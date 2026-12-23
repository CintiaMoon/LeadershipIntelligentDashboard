import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { run } from '@/tests/fixtures';
import { ScoreSnapshot } from './ScoreSnapshot';

describe('ScoreSnapshot', () => {
  it('shows the score and all four dimensions, described in one text for assistive technology', () => {
    render(<ScoreSnapshot result={run} dimensionName={(k) => k} change={4.5} />);
    const picture = screen.getByRole('img');
    expect(picture.getAttribute('aria-label')).toMatch(/Leadership Intelligence Score/);
    for (const key of ['TEAM_HEALTH', 'DELIVERY_STABILITY', 'TECHNICAL_RISK', 'LEADERSHIP_LOAD']) {
      expect(picture.getAttribute('aria-label')).toContain(key);
    }
    expect(screen.getByText(/\+4\.50 vs last assessment/)).toBeInTheDocument();
  });

  it('shows no change when none is given and a dash, never zero, for a missing score', () => {
    render(<ScoreSnapshot result={{ ...run, leadershipIntelligenceScore: undefined, dimensions: {} }} dimensionName={(k) => k} />);
    expect(screen.queryByText(/vs last assessment/)).not.toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });
});
