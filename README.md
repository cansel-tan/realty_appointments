# Realty Appointments

A modern Vue 3 + TypeScript application for managing real estate appointments with Airtable integration. Built with Composition API, Pinia state management, and Tailwind CSS for a clean, responsive interface.

<img width="718" height="410" alt="image" src="https://github.com/user-attachments/assets/eb19c027-958e-4a90-9ee9-fcbe5521ae3a" />


## Features

- **Appointment Management**: Create, edit, and view real estate appointments
- **Agent Management**: Assign multiple agents to appointments with visual bubble indicators
- **Contact Integration**: Search and manage client contacts
- **Advanced Filtering**: Filter by status, date range, agents, and search terms
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Real-time Updates**: Optimistic UI updates for better user experience
- **Status Management**: Track appointment status (Upcoming, Completed, Cancelled)
- **Date/Time Handling**: Proper timezone handling for appointment scheduling

## Tech Stack

- **Vue 3** with Composition API and `<script setup>`
- **TypeScript** for type safety
- **Vite** for fast development and building
- **Pinia** for state management
- **Vue Router** for navigation
- **Tailwind CSS** for styling
- **Airtable API** for data persistence

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Airtable account and API access

### Environment Setup

1. Clone the repository:

   ```sh
   git clone <repository-url>
   cd realty-appointments
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Create environment file:

   ```sh
   cp .env.example .env
   ```

4. Configure your Airtable credentials in `.env`:

   ```env
   VITE_AIRTABLE_API_KEY=your_api_key_here
   VITE_AIRTABLE_BASE_ID=your_base_id_here
   VITE_AIRTABLE_TABLE_APPOINTMENTS=Appointments
   VITE_AIRTABLE_TABLE_AGENTS=Agents
   VITE_AIRTABLE_TABLE_CONTACTS=Contacts
   ```

5. Get your Airtable credentials:
   - **API Key**: Visit [Airtable Account](https://airtable.com/account) → Personal access tokens
   - **Base ID**: Found in your Airtable base URL or API documentation
   - **Table Names**: Match your Airtable table names exactly

## Development

### Start Development Server

```sh
npm run dev
```

### Build for Production

```sh
npm run build
```

### Preview Production Build

```sh
npm run preview
```

### Type Checking

```sh
npm run type-check
```

### Linting

```sh
npm run lint
```

## Project Structure

```
src/
├── components/
│   ├── base/           # Reusable UI components
│   │   ├── BaseInput.vue
│   │   ├── BaseSelect.vue
│   │   ├── BaseDatePicker.vue
│   │   ├── BaseButton.vue
│   │   └── BaseModal.vue
│   ├── CreateAppointmentModal.vue
│   └── EditAppointmentModal.vue
├── stores/             # Pinia stores
│   ├── appointments.store.ts
│   ├── agents.store.ts
│   ├── contacts.store.ts
│   └── appointment-form.store.ts
├── services/           # API services
│   ├── appointments.service.ts
│   └── contacts.service.ts
├── types/              # TypeScript type definitions
│   └── appointments.ts
├── views/              # Page components
│   └── AppointmentsView.vue
└── router/             # Vue Router configuration
    └── index.ts
```

## UI Components

The project uses a component-based architecture with reusable base components:

- **BaseInput**: Input field with icon support and validation
- **BaseSelect**: Dropdown select with custom styling
- **BaseDatePicker**: Date/time picker with timezone handling
- **BaseButton**: Button component with multiple variants
- **BaseModal**: Modal component with backdrop and transitions

## Configuration

### Airtable Setup

1. Create tables in Airtable:
   - **Appointments**: Contains appointment data
   - **Agents**: Contains agent information with theme colors
   - **Contacts**: Contains client contact information

2. Required fields:
   - **Appointments**: `appointment_id`, `appointment_date`, `appointment_address`, `contact_id`, `agent_id`, `is_cancelled`
   - **Agents**: `name`, `theme_color`
   - **Contacts**: `contact_name`, `contact_surname`, `contact_email`, `contact_phone`

### Environment Variables

All environment variables are prefixed with `VITE_` to be accessible in the browser:

- `VITE_AIRTABLE_API_KEY`: Your Airtable API key
- `VITE_AIRTABLE_BASE_ID`: Your Airtable base ID
- `VITE_AIRTABLE_TABLE_APPOINTMENTS`: Appointments table name
- `VITE_AIRTABLE_TABLE_AGENTS`: Agents table name
- `VITE_AIRTABLE_TABLE_CONTACTS`: Contacts table name

## Deployment

### Build and Deploy

1. Build the project:

   ```sh
   npm run build
   ```

2. Deploy the `dist` folder to your hosting provider

3. Ensure environment variables are set in your hosting environment

## Development Tools

### Recommended IDE Setup

- **VSCode** with **Volar** extension
- **TypeScript** support for `.vue` files
- **ESLint** for code linting
- **Prettier** for code formatting

### Type Support

TypeScript cannot handle type information for `.vue` imports by default, so we use `vue-tsc` for type checking. The Volar extension provides TypeScript language service support for `.vue` files.

## License

This project is licensed under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For support and questions, please open an issue in the repository.
