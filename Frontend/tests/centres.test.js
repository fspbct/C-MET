import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';
import CentresPage from '@/pages/centres/index';
import centresData from '@/data/centres.json';

const renderWithTheme = (component) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe('Centres & Laboratories Page (/centres)', () => {
  test('renders page hero H1 and institutional lead text', () => {
    renderWithTheme(<CentresPage centres={centresData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Centres/i })).toBeInTheDocument();
    expect(screen.getAllByText(/implemented in three laboratories/i).length).toBeGreaterThan(0);
  });

  test('renders all 3 laboratories with names and centre heads', () => {
    renderWithTheme(<CentresPage centres={centresData} />);
    expect(
      screen.getByRole('heading', { level: 2, name: /HQ cum Pune Laboratory/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Hyderabad Laboratory/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Thrissur Laboratory/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/Dr. M. V. Kulkarni/i)).toBeInTheDocument();
    expect(screen.getByText(/Dr. S. Rajesh Kumar/i)).toBeInTheDocument();
    expect(screen.getByText(/Dr. Y. Purushotham/i)).toBeInTheDocument();
  });

  test('renders core thrust areas for Pune, Hyderabad, and Thrissur', () => {
    renderWithTheme(<CentresPage centres={centresData} />);
    expect(screen.getAllByText(/Integrated Electronics Packaging/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ultra High Purity Materials/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Microwave Dielectric Substrates/i).length).toBeGreaterThan(0);
  });

  test('renders campus profile action buttons', () => {
    renderWithTheme(<CentresPage centres={centresData} />);
    const buttons = screen.getAllByRole('link', { name: /View Campus Profile/i });
    expect(buttons.length).toBe(3);
    expect(buttons[0]).toHaveAttribute('href', '/centres/pune');
    expect(buttons[1]).toHaveAttribute('href', '/centres/hyderabad');
    expect(buttons[2]).toHaveAttribute('href', '/centres/thrissur');
  });
});
