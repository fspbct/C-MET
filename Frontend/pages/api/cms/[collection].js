/**
 * Authenticated CMS API Route with Strict Role-Based Access Control (RBAC):
 *   admin       -> create & edit/delete own drafts across content collections; cannot publish/archive
 *   reviewer    -> review queue, approve/publish, return to draft, archive; cannot create or delete
 *   super_admin -> full access across all collections including staff & hero slides
 * @file pages/api/cms/[collection].js
 */

import { getSessionFromRequest, canPublish, getRolePermissions } from '@/lib/cms/auth';
import {
  COLLECTION_FILES,
  readCollection,
  writeCollection,
  queryCollection,
  slugify,
} from '@/lib/cms/store';
import { recordVisit } from '@/lib/cms/analytics';
import { validateCmsRecordInput, sanitizeText } from '@/lib/validation';

export default function handler(req, res) {
  const { collection } = req.query;

  if (!COLLECTION_FILES[collection]) {
    return res.status(404).json({ error: `Invalid CMS collection: ${collection}` });
  }

  recordVisit({ kind: 'api', path: `/api/cms/${collection}` });

  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const perms = getRolePermissions(session.role);
  if (!perms.allowedCollections.includes(collection)) {
    return res.status(403).json({
      error: `Role "${session.role}" does not have access to "${collection}".`,
    });
  }

  if (req.method === 'GET') {
    const { type, kind, workflowStatus, q, page = 1, pageSize = 50 } = req.query;
    const result = queryCollection(collection, {
      type,
      kind,
      workflowStatus: workflowStatus || 'all',
      includeAllWorkflows: true,
      q,
      page,
      pageSize,
    });
    return res.status(200).json(result);
  }

  if (req.method === 'POST') {
    if (!perms.canCreate) {
      return res.status(403).json({
        error: 'Reviewers cannot create new entries directly; please approve or review submitted records.',
      });
    }

    const body = req.body || {};
    const validation = validateCmsRecordInput(collection, body, { isPatch: false });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
    }

    const items = readCollection(collection);
    const titleEn = sanitizeText(
      typeof body.title === 'object' ? body.title.en : body.title || body.name || 'Untitled',
      { maxLength: 300 }
    );
    const titleHi = sanitizeText(
      typeof body.title === 'object' ? body.title.hi : body.titleHi || '',
      { maxLength: 400 }
    );

    const requestedStatus = body.workflowStatus || 'draft';
    let finalWorkflowStatus = requestedStatus;
    if (
      (requestedStatus === 'published' || requestedStatus === 'archived') &&
      !canPublish(session.role)
    ) {
      finalWorkflowStatus = 'in_review';
    }

    const id = body.id || `${collection.slice(0, 4)}-${Date.now()}`;
    const slug = body.slug || `${slugify(titleEn) || id}-${String(Date.now()).slice(-4)}`;
    const nowIso = new Date().toISOString();

    const newItem = {
      ...body,
      id,
      slug,
      title:
        typeof body.title === 'object'
          ? body.title
          : body.name
            ? body.name
            : { en: titleEn, hi: titleHi || titleEn },
      workflowStatus: finalWorkflowStatus,
      createdBy: session.username,
      createdByName: session.name,
      createdAt: nowIso,
      updatedAt: nowIso,
      publishedOn: body.publishedOn || nowIso.slice(0, 10),
      reviewedBy:
        finalWorkflowStatus === 'published' ? session.username : body.reviewedBy || null,
      reviewedAt: finalWorkflowStatus === 'published' ? nowIso : undefined,
      files: Array.isArray(body.files) ? body.files : [],
    };

    items.unshift(newItem);
    writeCollection(collection, items);

    return res.status(201).json({ item: newItem });
  }

  if (req.method === 'PATCH') {
    const body = req.body || {};
    if (!body.id) {
      return res.status(400).json({ error: 'Record id is required for update.' });
    }
    const validation = validateCmsRecordInput(collection, body, { isPatch: true });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
    }

    const items = readCollection(collection);
    const idx = items.findIndex((x) => String(x.id) === String(body.id));
    if (idx === -1) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    const existing = items[idx];
    const requestedWorkflow = body.workflowStatus;

    if (
      (requestedWorkflow === 'published' || requestedWorkflow === 'archived') &&
      !canPublish(session.role)
    ) {
      return res.status(403).json({
        error: 'Only Reviewer or Super Admin accounts can publish or archive content.',
      });
    }

    if (!perms.canEditAny) {
      const existingStatus = existing.workflowStatus || 'published';
      if (existing.createdBy && existing.createdBy !== session.username) {
        return res.status(403).json({
          error: 'Admins can only edit records they created.',
        });
      }
      if (existingStatus === 'published' || existingStatus === 'archived') {
        return res.status(403).json({
          error: 'Published or archived records can only be modified by a Reviewer or Super Admin.',
        });
      }
    }

    const nowIso = new Date().toISOString();
    const transitioningToPublished =
      requestedWorkflow === 'published' && existing.workflowStatus !== 'published';

    const updated = {
      ...existing,
      ...body,
      publishedOn:
        body.publishedOn ||
        (transitioningToPublished ? nowIso.slice(0, 10) : existing.publishedOn),
      updatedAt: nowIso,
      updatedBy: session.username,
      reviewedBy:
        requestedWorkflow === 'published' || requestedWorkflow === 'archived'
          ? session.username
          : existing.reviewedBy,
      reviewedAt:
        requestedWorkflow === 'published' || requestedWorkflow === 'archived'
          ? nowIso
          : existing.reviewedAt,
    };

    items[idx] = updated;
    writeCollection(collection, items);

    return res.status(200).json({ item: updated });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ error: 'Query parameter id is required.' });
    }

    const items = readCollection(collection);
    const idx = items.findIndex((x) => String(x.id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    const target = items[idx];
    if (!perms.canDeleteAny) {
      const isOwnDraft =
        perms.canDeleteOwnDrafts &&
        target.createdBy === session.username &&
        (target.workflowStatus || 'draft') === 'draft';
      if (!isOwnDraft) {
        return res.status(403).json({
          error: 'Only Super Admin can delete published/other records; Admins may delete only their own drafts.',
        });
      }
    }

    items.splice(idx, 1);
    writeCollection(collection, items);
    return res.status(200).json({ deleted: id });
  }

  res.setHeader('Allow', ['GET', 'POST', 'PATCH', 'DELETE']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
