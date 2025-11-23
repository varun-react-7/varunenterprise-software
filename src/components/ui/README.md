# UI Components

Reusable UI components for consistent design across the application.

## Components

### Button

A versatile button component with multiple variants and sizes.

```tsx
import { Button } from '@/components/ui';

// Primary button (default)
<Button>Click me</Button>

// Secondary button
<Button variant="secondary">Cancel</Button>

// Outline button
<Button variant="outline">Learn More</Button>

// Danger button
<Button variant="danger">Delete</Button>

// Ghost button
<Button variant="ghost">Skip</Button>

// Different sizes
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

// Loading state
<Button isLoading>Processing...</Button>

// Disabled state
<Button disabled>Disabled</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' (default: 'md')
- `isLoading`: boolean (default: false)
- All standard button HTML attributes

---

### Input

Text input component with label, error, and helper text support.

```tsx
import { Input } from '@/components/ui';

// Basic input
<Input type="text" placeholder="Enter name" />

// With label
<Input label="Name" type="text" placeholder="Enter your name" />

// With error
<Input 
  label="Email" 
  type="email" 
  error="Invalid email address" 
/>

// With helper text
<Input 
  label="Password" 
  type="password" 
  helperText="Must be at least 8 characters" 
/>

// Required field
<Input label="Username" type="text" required />
```

**Props:**
- `label`: string (optional)
- `error`: string (optional)
- `helperText`: string (optional)
- All standard input HTML attributes

---

### Textarea

Multi-line text input component.

```tsx
import { Textarea } from '@/components/ui';

// Basic textarea
<Textarea rows={4} placeholder="Enter description" />

// With label and error
<Textarea 
  label="Description" 
  rows={4} 
  error="Description is required" 
/>
```

**Props:**
- `label`: string (optional)
- `error`: string (optional)
- `helperText`: string (optional)
- All standard textarea HTML attributes

---

### Label

Form label component with required indicator.

```tsx
import { Label } from '@/components/ui';

<Label htmlFor="name">Name</Label>
<Label htmlFor="email" required>Email</Label>
```

**Props:**
- `required`: boolean (default: false)
- All standard label HTML attributes

---

### Select

Dropdown select component.

```tsx
import { Select } from '@/components/ui';

const options = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
];

<Select 
  label="Choose an option" 
  options={options} 
  placeholder="Select..." 
/>

<Select 
  label="Status" 
  options={options} 
  error="Please select an option" 
/>
```

**Props:**
- `label`: string (optional)
- `options`: Array<{ value: string | number, label: string }>
- `placeholder`: string (optional)
- `error`: string (optional)
- `helperText`: string (optional)
- All standard select HTML attributes

---

### Card

Card container component with sub-components.

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description text</CardDescription>
  </CardHeader>
  <CardContent>
    Card content goes here
  </CardContent>
</Card>

// Different padding
<Card padding="sm">Small padding</Card>
<Card padding="lg">Large padding</Card>

// Different shadows
<Card shadow="none">No shadow</Card>
<Card shadow="lg">Large shadow</Card>
```

**Props:**
- `padding`: 'none' | 'sm' | 'md' | 'lg' (default: 'md')
- `shadow`: 'none' | 'sm' | 'md' | 'lg' (default: 'sm')

---

### Badge

Badge component for labels and status indicators.

```tsx
import { Badge } from '@/components/ui';

<Badge>New</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Inactive</Badge>
<Badge variant="info">Info</Badge>

// Different sizes
<Badge size="sm">Small</Badge>
<Badge size="lg">Large</Badge>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' (default: 'md')

---

### Alert

Alert component for notifications and messages.

```tsx
import { Alert } from '@/components/ui';

<Alert variant="success" title="Success!">
  Your changes have been saved.
</Alert>

<Alert variant="error" title="Error">
  Something went wrong. Please try again.
</Alert>

<Alert variant="warning">
  Please review your information before submitting.
</Alert>

<Alert variant="info" title="Info" onClose={() => console.log('closed')}>
  This is an informational message.
</Alert>
```

**Props:**
- `variant`: 'success' | 'error' | 'warning' | 'info' (default: 'info')
- `title`: string (optional)
- `onClose`: () => void (optional)

---

### LoadingSpinner

Loading spinner component.

```tsx
import { LoadingSpinner } from '@/components/ui';

<LoadingSpinner />
<LoadingSpinner size="sm" />
<LoadingSpinner size="lg" text="Loading..." />
```

**Props:**
- `size`: 'sm' | 'md' | 'lg' (default: 'md')
- `text`: string (optional)

---

## Usage Example

```tsx
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';

function MyForm() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4">
          <Input 
            label="Name" 
            type="text" 
            required 
            placeholder="Enter your name" 
          />
          <Input 
            label="Email" 
            type="email" 
            required 
            placeholder="Enter your email" 
          />
          <div className="flex gap-4">
            <Button type="submit">Submit</Button>
            <Button variant="secondary" type="button">Cancel</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
```

