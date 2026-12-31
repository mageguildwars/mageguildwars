import { render, screen } from '@testing-library/react';

import { parseBbCode, redactBbCode } from '@mageguildwars/contracts';

import { BbCode } from './BbCode';

const renderText = (source: string) => render(<BbCode nodes={parseBbCode(source).nodes} />);

describe('BbCode', () => {
  it('shows HTML from the text as text', () => {
    const source = '<img src=x onerror=alert(1)><script>alert(1)</script>';
    const { container } = renderText(`[b]${source}[/b]`);

    expect(screen.getByText(source)).toBeInTheDocument();
    expect(container.querySelector('img, script')).toBeNull();
  });

  it('opens links safely', () => {
    renderText('[url=https://a.test/]strona[/url]');
    const link = screen.getByRole('link', { name: 'strona' });

    expect(link).toHaveAttribute('href', 'https://a.test/');
    expect(link).toHaveAttribute('rel', 'nofollow ugc noopener noreferrer');
  });

  it('passes a color to CSS', () => {
    renderText('[color=#ff2056]ogień[/color]');

    expect(screen.getByText('ogień').style.getPropertyValue('--hex')).toBe('#ff2056');
  });

  it('shows a hidden fragment with its frame to those who may see it', () => {
    renderText('[mg]plan[/mg]');

    expect(screen.getByText('Treść dla Mistrzów Gry')).toBeInTheDocument();
    expect(screen.getByText('plan')).toBeInTheDocument();
  });

  it('shows only the frame to everyone else', () => {
    const nodes = redactBbCode(parseBbCode('[mg]plan[/mg]').nodes, () => false);
    render(<BbCode nodes={nodes} />);

    expect(screen.getByText('Treść dla Mistrzów Gry')).toBeInTheDocument();
    expect(screen.queryByText(/Widzą/)).toBeNull();
    expect(screen.queryByText('plan')).toBeNull();
  });
});
