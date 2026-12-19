import { contactMessageSchema } from '@portfolio/validation';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { PROFILE, stubApi } from './helpers/fetch-stub';

describe('App', () => {
  it('renders the home page', async () => {
    stubApi();
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: PROFILE.fullName })).toBeTruthy();
  });

  it('resolves workspace packages', () => {
    expect(contactMessageSchema.safeParse({}).success).toBe(false);
  });
});
