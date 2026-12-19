import { contactMessageSchema } from '@portfolio/validation';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/app/App';

describe('App', () => {
  it('renders', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeTruthy();
  });

  it('resolves workspace packages', () => {
    expect(contactMessageSchema.safeParse({}).success).toBe(false);
  });
});
