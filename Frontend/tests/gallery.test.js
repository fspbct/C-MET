import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';
import PhotoGalleryPage from '@/pages/gallery';
import GalleryManagerPanel from '@/components/admin/GalleryManagerPanel';

const renderWithTheme = (ui) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('Public Photo Gallery & Admin Gallery Manager', () => {
  const samplePhotos = [
    {
      id: 'gal-1',
      titleText: 'Swachhata Awareness Camp',
      captionText: 'Clean campus event at Pune HQ.',
      event: 'Swachhata Pakhwada 2026',
      eventDate: '2026-12-02',
      centre: 'Pune',
      visibility: 'public',
      imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
      uploadedBy: 'admin',
      uploadedByName: 'Dr. A. Kulkarni',
      isNew: true,
    },
    {
      id: 'gal-2',
      titleText: 'Hyderabad CoE Workshop',
      captionText: 'E-waste workshop demo.',
      event: 'Technical Workshop',
      eventDate: '2025-10-10',
      centre: 'Hyderabad',
      visibility: 'public',
      imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/thrissur.jpg',
      uploadedBy: 'reviewer',
      uploadedByName: 'Dr. M. Kulkarni',
      isNew: false,
    },
  ];

  test('Public /gallery renders photos with filters and opens interactive Lightbox', () => {
    renderWithTheme(
      <PhotoGalleryPage
        initialItems={samplePhotos}
        facets={{
          events: ['Swachhata Pakhwada 2026', 'Technical Workshop'],
          centres: ['Hyderabad', 'Pune', 'Thrissur'],
          uploaders: [
            { username: 'admin', name: 'Dr. A. Kulkarni' },
            { username: 'reviewer', name: 'Dr. M. Kulkarni' },
          ],
        }}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: /Photo Gallery/i })).toBeInTheDocument();
    expect(screen.getByText('Swachhata Awareness Camp')).toBeInTheDocument();
    expect(screen.getByText('Hyderabad CoE Workshop')).toBeInTheDocument();

    // Filter by clicking quick event chip
    fireEvent.click(screen.getByRole('button', { name: 'Technical Workshop' }));
    expect(screen.queryByText('Swachhata Awareness Camp')).not.toBeInTheDocument();
    expect(screen.getByText('Hyderabad CoE Workshop')).toBeInTheDocument();

    // Reset filter and open Lightbox on click
    fireEvent.click(screen.getByLabelText(/Reset gallery filters/i));
    fireEvent.click(screen.getByText('Swachhata Awareness Camp'));
    expect(screen.getByLabelText(/close lightbox/i)).toBeInTheDocument();
    expect(screen.getByText(/Uploaded by: Dr\. A\. Kulkarni/i)).toBeInTheDocument();
  });

  test('GalleryManagerPanel supports private/public scope filtering, privacy toggling, and upload validation', async () => {
    const managerItems = [
      ...samplePhotos,
      {
        id: 'gal-priv',
        titleText: 'My Private Lab Draft Photo',
        event: 'Lab Inspection',
        eventDate: '2026-12-06',
        centre: 'Pune',
        visibility: 'private',
        imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
        uploadedBy: 'admin',
        uploadedByName: 'Dr. A. Kulkarni',
      },
    ];

    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: async () => ({ item: { id: 'gal-priv', visibility: 'public' } }) })
    );

    const onReload = jest.fn();
    renderWithTheme(
      <GalleryManagerPanel
        items={managerItems}
        facets={{ events: ['Lab Inspection'], centres: ['Pune', 'Hyderabad'], uploaders: [] }}
        sessionUser={{ username: 'admin', name: 'Dr. A. Kulkarni', role: 'admin' }}
        onReload={onReload}
      />
    );

    expect(screen.getByText('My Private Lab Draft Photo')).toBeInTheDocument();

    // Filter by "My Private Only"
    fireEvent.click(screen.getByRole('button', { name: /My Private Only/i }));
    expect(screen.getByText('My Private Lab Draft Photo')).toBeInTheDocument();
    expect(screen.queryByText('Hyderabad CoE Workshop')).not.toBeInTheDocument();

    // Toggle Make Public
    fireEvent.click(screen.getByRole('button', { name: /Make Public/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/gallery',
        expect.objectContaining({ method: 'PATCH' })
      );
    });

    // Open Upload Photo dialog and verify validation requires image & metadata
    fireEvent.click(screen.getByRole('button', { name: /Upload Photo/i }));
    expect(await screen.findByText(/Upload Photo to C-MET Gallery/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Save to Gallery/i }));
    expect(await screen.findByText(/Please upload a JPG, PNG, or WEBP photo/i)).toBeInTheDocument();
  });
});
