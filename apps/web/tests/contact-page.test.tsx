import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement | HTMLTextAreaElement;
const sendButton = () => screen.getByRole('button', { name: /Send message|Sending/ }) as HTMLButtonElement;

function fillValid() {
  fireEvent.change(field('Name'), { target: { value: ' Ada Lovelace ' } });
  fireEvent.change(field('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.change(field('Subject'), { target: { value: 'Hello' } });
  fireEvent.change(field('Message'), { target: { value: 'I enjoyed your projects.' } });
}

const contactCalls = (spy: ReturnType<typeof stubApi>) =>
  spy.mock.calls.filter(([url, init]) => String(url).endsWith('/api/v1/contact-messages') && init?.method === 'POST');

describe('contact page', () => {
  it('validates locally without calling the API', async () => {
    const spy = stubApi();
    renderRoute('/contact');
    fireEvent.change(field('Email'), { target: { value: 'not-an-email' } });
    fireEvent.click(sendButton());
    expect(await screen.findByText('Name is required.')).toBeTruthy();
    expect(screen.getByText('A valid email address is required.')).toBeTruthy();
    expect(screen.getByText('Subject is required.')).toBeTruthy();
    expect(screen.getByText('Message is required.')).toBeTruthy();
    expect(field('Name').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(field('Name'));
    expect(contactCalls(spy)).toHaveLength(0);
  });

  it('submits valid input to the contact API and shows a confirmation only after success', async () => {
    const spy = stubApi({ '/contact-messages': () => ({ status: 201, data: { received: true } }) });
    renderRoute('/contact');
    fillValid();
    fireEvent.click(sendButton());
    const status = await screen.findByRole('status');
    expect(within(status).getByRole('heading', { name: 'Message sent' })).toBeTruthy();
    expect(document.activeElement).toBe(status);
    const [[, init]] = contactCalls(spy) as [[unknown, RequestInit]];
    expect(JSON.parse(String(init.body))).toEqual({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      subject: 'Hello',
      message: 'I enjoyed your projects.',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Send another message' }));
    expect(field('Name').value).toBe('');
  });

  it('disables the button while sending so a message cannot be sent twice', async () => {
    let resolve!: (response: Response) => void;
    const spy = stubApi();
    spy.mockImplementation(async (input) =>
      String(input).endsWith('/contact-messages') ? new Promise<Response>((r) => (resolve = r)) : new Response('{}', { status: 404 }),
    );
    renderRoute('/contact');
    fillValid();
    fireEvent.click(sendButton());
    await waitFor(() => expect(sendButton().disabled).toBe(true));
    expect(sendButton().textContent).toBe('Sending…');
    fireEvent.click(sendButton());
    fireEvent.submit(sendButton().form!);
    expect(contactCalls(spy)).toHaveLength(1);
    expect(screen.queryByRole('status', { name: /Message sent/ })).toBeNull();
    await act(async () => resolve(new Response(JSON.stringify({ success: true, data: {} }), { status: 201 })));
    expect(await screen.findByRole('heading', { name: 'Message sent' })).toBeTruthy();
  });

  it('shows API validation errors on the matching fields', async () => {
    stubApi({
      '/contact-messages': {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The request contains invalid fields.',
            details: [{ field: 'email', message: 'Email domain is not accepted.' }],
            requestId: 'r1',
          },
        },
      },
    });
    renderRoute('/contact');
    fillValid();
    fireEvent.click(sendButton());
    expect(await screen.findByText('Email domain is not accepted.')).toBeTruthy();
    expect(field('Email').getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByRole('heading', { name: 'Message sent' })).toBeNull();
    expect(field('Message').value).toBe('I enjoyed your projects.');
  });

  it.each([
    [429, 'Too many messages have been sent'],
    [500, 'The server had a problem'],
  ])('explains a %s failure and keeps the message', async (status, text) => {
    stubApi({ '/contact-messages': { status } });
    renderRoute('/contact');
    fillValid();
    fireEvent.click(sendButton());
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Your message was not sent.');
    expect(alert.textContent).toContain(text);
    expect(field('Message').value).toBe('I enjoyed your projects.');
    expect(sendButton().disabled).toBe(false);
  });

  it('sets mobile-friendly keyboard hints', () => {
    stubApi();
    renderRoute('/contact');
    expect(field('Email').getAttribute('type')).toBe('email');
    expect(field('Email').getAttribute('inputmode')).toBe('email');
    expect(field('Email').getAttribute('autocomplete')).toBe('email');
    expect(field('Name').getAttribute('autocomplete')).toBe('name');
    expect(field('Message').getAttribute('maxlength')).toBe('5000');
  });

  it('lists other contact methods from the profile', async () => {
    stubApi();
    renderRoute('/contact');
    const aside = await screen.findByRole('complementary', { name: 'Other ways to reach me' });
    expect(within(aside).getByRole('link', { name: 'ada@example.com' })).toBeTruthy();
  });
});
