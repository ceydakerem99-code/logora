# Logora - Konuşma Terapi Platformu

Speech therapy ecosystem for patients, parents, and therapists.

## Tech Stack

- **Mobile**: Expo React Native (Expo Router, NativeWind)
- **Web Dashboard**: Next.js 14 (App Router, Tailwind CSS)
- **Backend**: Supabase (Auth, Database, Storage, Edge Functions)
- **Database**: PostgreSQL with RLS
- **State**: Zustand
- **Charts**: Recharts
- **Voice**: OpenAI Whisper API
- **UI**: NativeWind / Tailwind CSS

## Project Structure

```
logora/
├── apps/
│   ├── mobile/          # Expo React Native app
│   │   ├── app/         # Expo Router screens
│   │   ├── components/  # Reusable components
│   │   ├── stores/      # Zustand state stores
│   │   └── lib/         # Utilities (supabase, voice, offline)
│   └── web/             # Next.js therapist dashboard
│       └── src/
│           ├── app/     # Next.js App Router pages
│           └── lib/     # Utilities
├── packages/
│   └── shared/          # Shared types, constants, config
├── supabase/
│   ├── migrations/      # SQL schema migrations
│   └── functions/       # Edge Functions
└── README.md
```

## User Roles

| Role | Platform | Features |
|------|----------|----------|
| Patient (Adult) | Mobile | Exercises, voice recording, progress tracking |
| Parent | Mobile | Child profiles, screen time, progress monitoring |
| Therapist | Mobile + Web | Patient management, assignments, reports, analytics |
| Admin | Web | Content management, user administration |

## Getting Started

### Prerequisites

- Node.js >= 18
- Yarn
- Expo CLI
- Supabase CLI

### Setup

```bash
# Install dependencies
yarn install

# Configure environment
cp .env.example .env
# Fill in your Supabase and OpenAI credentials

# Run database migrations
supabase db push

# Start mobile app
yarn mobile

# Start web dashboard
yarn web
```

### Supabase Setup

1. Create a new Supabase project
2. Run migrations from `supabase/migrations/`
3. Create storage buckets: `voice-recordings`, `exercise-assets`, `profile-images`, `reports`
4. Deploy edge functions: `supabase functions deploy`
5. Set environment variables in Supabase dashboard

## Disorder Modules

- Artikülasyon (Speech Sound Disorders)
- Kekemelik (Stuttering)
- Apraksi (Childhood Apraxia)
- Afazi (Aphasia)
- Fonolojik Bozukluklar (Phonological Disorders)
- Disleksi (Dyslexia)

## Exercise Types

Letter/syllable/word/sentence repetition, story reading, breathing, pacing, rhythm speaking, naming, matching, word finding, sentence completion.

## Voice Analysis

- Speech-to-text via OpenAI Whisper
- Pronunciation accuracy scoring (0-100)
- Phoneme-level analysis heatmap
- Fluency and speaking speed metrics

## Child Gamification

- Mascot system (Panda, Fox, Owl, Rabbit)
- Coin economy and level progression
- Daily quests and achievements
- Reward store with sponsor items

## Offline Support

- Downloaded exercises available offline
- Mini games playable offline
- Voice records queued for sync
- Automatic sync when online
