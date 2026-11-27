import { Alert, AlertActions, AlertButton, AlertDescription, AlertTitle } from '@cognite/aura/components/alert';
import { Card, CardContent, CardHeader, CardHeaderCenter, CardTitle } from '@cognite/aura/components/card';
import { Component } from 'react';
import type { ReactNode } from 'react';

import { errorMessage } from '@/lib/format';

type PanelErrorBoundaryProps = {
  /** Names the area in the fallback, e.g. "Sensor trends". */
  title: string;
  className?: string;
  children: ReactNode;
};

type PanelErrorBoundaryState = { error: unknown };

/**
 * Contains render-time crashes to one area so the rest of the page keeps
 * working (FR-015). Fetch errors are handled inside each panel; this catches
 * bugs and unexpected data that throw while rendering.
 */
export class PanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  state: PanelErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): PanelErrorBoundaryState {
    return { error };
  }

  private readonly reset = () => this.setState({ error: null });

  render() {
    const { title, className, children } = this.props;
    if (this.state.error === null) return children;

    return (
      <Card className={className}>
        <CardHeader>
          <CardHeaderCenter>
            <CardTitle as="h2">{title}</CardTitle>
          </CardHeaderCenter>
        </CardHeader>
        <CardContent>
          <Alert variant="error">
            <AlertTitle>{title} stopped working</AlertTitle>
            <AlertDescription>
              {errorMessage(this.state.error)} The rest of the page still works.
            </AlertDescription>
            <AlertActions>
              <AlertButton onClick={this.reset}>Try again</AlertButton>
            </AlertActions>
          </Alert>
        </CardContent>
      </Card>
    );
  }
}
