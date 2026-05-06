# Quotemate AI

An AI-powered quotation platform that connects customers with service agencies through intelligent phone conversations powered by Bland.AI.

## Features

- **AI-Powered Phone Calls**: Customers receive instant quotes through natural AI conversations
- **Agency Management**: Service providers can register and manage their pricing rules
- **Real-time Dashboard**: Track leads, calls, and revenue
- **Intelligent Pricing**: AI agents negotiate within predefined pricing parameters
- **Multi-Service Support**: Supports various service categories (Plumbing, Landscaping, Cleaning, etc.)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Bland AI
1. Sign up for a Bland AI account at [https://app.bland.ai/](https://app.bland.ai/)
2. Get your API key from the Bland AI dashboard
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Add your Bland AI API key to the `.env` file:
   ```
   VITE_BLAND_API_KEY=your_actual_api_key_here
   ```

### 3. Start Development Server
```bash
npm run dev
```

## How It Works

### For Customers:
1. Browse available service agencies
2. Select an agency and fill out contact information
3. Receive an AI-powered phone call within 30 seconds
4. Discuss service needs with the AI agent
5. Get instant pricing and negotiate
6. Confirm details and schedule service

### For Agencies:
1. Register your agency with service types and pricing rules
2. AI agents are automatically trained with your pricing structure
3. Receive qualified leads through the dashboard
4. Follow up with customers to schedule services

### AI Agent Capabilities:
- Professional introduction and service explanation
- Intelligent questioning about customer needs
- Dynamic pricing based on agency rules
- Price negotiation within defined parameters
- Lead qualification and detail confirmation
- Appointment scheduling coordination

## Technology Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **AI Integration**: Bland.AI for phone conversations
- **Icons**: Lucide React
- **Routing**: React Router
- **Storage**: Local Storage (demo) - easily replaceable with database

## API Integration

The platform integrates with Bland.AI's phone API to:
- Initiate outbound calls to customers
- Provide AI agents with custom prompts and pricing rules
- Handle real-time conversation flow
- Record call outcomes and customer details

## Environment Variables

- `VITE_BLAND_API_KEY`: Your Bland AI API key (required for phone calls)

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```
##Upcoming Builds
 - obtaining call info to dashboard stats
 - in-browser convo features
   
## Production Deployment

1. Set up environment variables in your hosting platform
2. Build the application: `npm run build`
3. Deploy the `dist` folder to your hosting service
4. Ensure your Bland AI webhook URLs (if used) point to your production domain

## Support



For issues with:
- **Bland AI Integration**: Check your API key and account credits
- **Phone Calls**: Verify phone number format (+1 for US numbers)
- **General Issues**: Check browser console for error messages

## License

This project is licensed under the MIT License.
