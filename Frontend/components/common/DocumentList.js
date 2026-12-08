import React from 'react';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';

/**
 * Accessible Document & Download List
 * @param {{
 *   documents: Array<{ fileName: string, fileUrl: string, fileSize?: string, publishDate?: string, docType?: string }>
 * }} props
 */
export default function DocumentList({ documents = [] }) {
  const { t } = useTranslation('common');

  if (!documents || documents.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('common.noRecords')}
      </Typography>
    );
  }

  return (
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
      <List disablePadding>
        {documents.map((doc, idx) => (
          <ListItem
            key={doc.fileName || idx}
            divider={idx < documents.length - 1}
            sx={{
              py: 1.5,
              px: 2,
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 1.5,
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
              <PictureAsPdfIcon />
            </ListItemIcon>

            <ListItemText
              primary={doc.fileName}
              secondary={
                <>
                  {doc.docType && <span>{doc.docType} • </span>}
                  {doc.fileSize && <span>{doc.fileSize} • </span>}
                  {doc.publishDate && (
                    <span>
                      {t('common.publishedOn')} {doc.publishDate}
                    </span>
                  )}
                </>
              }
              primaryTypographyProps={{
                variant: 'body2',
                fontWeight: 600,
                color: 'text.primary',
              }}
              secondaryTypographyProps={{
                variant: 'caption',
                color: 'text.secondary',
              }}
            />

            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
              href={doc.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 600 }}
            >
              {t('common.download')}
            </Button>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}
