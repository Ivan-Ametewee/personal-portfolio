import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renders a button with variant classes', () => {
    render(<Button variant="outline">Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.dataset.variant).toBe('outline');
    expect(button.className).toContain('border');
  });

  it('merges conflicting classes, letting the caller win', () => {
    render(<Button className="h-12">Tall</Button>);
    const classes = screen.getByRole('button').className.split(' ');
    expect(classes).toContain('h-12');
    expect(classes).not.toContain('h-9');
  });

  it('renders as its child element with asChild', () => {
    render(
      <Button asChild>
        <a href="/projects">Projects</a>
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Projects' }).dataset.slot).toBe('button');
  });
});
