# @magicwrx/auth-tool

Shared authentication components and utilities using Supabase and Google OAuth.

## Installation

```bash
npm install @magicwrx/auth-tool
```

## Usage

### Basic Setup

```tsx
import { LoginButton, LogoutButton } from '@magicwrx/auth-tool';

function App() {
  return (
    <div>
      <LoginButton />
      <LogoutButton />
    </div>
  );
}
```

### Custom Supabase Client

```tsx
import { createClient } from '@magicwrx/auth-tool/lib/supabase/client';

const supabase = createClient();
```

## Components

### LoginButton
Handles Google OAuth login with Supabase.

**Props:**
- `redirectTo?: string` - Redirect URL after login
- `className?: string` - Custom CSS classes
- `supabaseClient?: SupabaseClient` - Custom Supabase client

### LogoutButton
Handles user logout.

**Props:**
- `className?: string` - Custom CSS classes
- `supabaseClient?: SupabaseClient` - Custom Supabase client

## Peer Dependencies

- `@supabase/supabase-js`: ^2.89.0
- `next`: ^15.0.0 || ^16.0.0
- `react`: ^19.2.3
- `react-dom`: ^19.2.3

## Development

```bash
npm run build
npm run dev
```

## License

Private - MagicWRX</content>
<parameter name="filePath">/Users/brianlindahl/Development/Business/SHARED/auth-tool/README.md