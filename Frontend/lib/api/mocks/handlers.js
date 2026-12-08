import { http, HttpResponse } from 'msw';
import announcementsData from '@/data/announcements.json';
import centresData from '@/data/centres.json';
import rndAreasData from '@/data/rnd-areas.json';
import tendersData from '@/data/tenders.json';
import jobsData from '@/data/jobs.json';

export const handlers = [
  http.get('/api/v1/announcements', () => {
    return HttpResponse.json(announcementsData);
  }),
  http.get('/api/v1/centres', () => {
    return HttpResponse.json(centresData);
  }),
  http.get('/api/v1/rnd-areas', () => {
    return HttpResponse.json(rndAreasData);
  }),
  http.get('/api/v1/tenders', () => {
    return HttpResponse.json(tendersData);
  }),
  http.get('/api/v1/jobs', () => {
    return HttpResponse.json(jobsData);
  }),
];
