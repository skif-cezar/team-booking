import { vi } from 'vitest';

// jsdom не реализует scrollTo и пишет «Not implemented» в консоль при каждом вызове
vi.stubGlobal('scrollTo', vi.fn());
