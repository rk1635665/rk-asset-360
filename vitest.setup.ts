import { configure } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Full-page tests render every panel; under a parallel run the default 1 s for
// findBy/waitFor is too tight and makes them flaky. 3 s still fails fast.
configure({ asyncUtilTimeout: 3000 });
