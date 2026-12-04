# Chat with the Fathers – Implementation Guide

## Overview

The **Chat with the Fathers** feature integrates Anthropic's Claude API with your Patristic Mystic app, allowing users to ask questions about Orthodox theology, theosis, the Church Fathers, and liturgical practice. Responses are grounded in patristic sources from the first seven centuries (AD 100-700).

## Features

✅ **AI-Powered Patristic Theology Chat**
- Ask about theosis, kenosis, recapitulation, and Christian transformation
- Receive responses grounded in Church Fathers (Athanasius, Maximus, Gregory of Nazianzus, etc.)
- Full conversation history with offline support
- Source attribution showing which Fathers were cited

✅ **Implementation**
- New tab: "💬 Fathers" in the bottom navigation
- Redux state management for chat persistence
- Claude API v1 integration with custom system prompt
- Error handling and fallback responses
- Responsive UI matching the app's existing design

✅ **Cost Management**
- ~$0.01-0.05 per message (Claude 3.5 Sonnet pricing)
- Subscription model: included in $0.99/month app fee
- ~100 messages/month covers typical user behavior

---

## Setup Instructions

### Step 1: Get Your Claude API Key

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign up or log in
3. Click **API Keys** in the left sidebar
4. Click **Create Key**
5. Copy the key (starts with `sk-ant-`)

### Step 2: Add API Key to Your App

1. Open `.env` file in the root of your project:
   ```
   EXPO_PUBLIC_CLAUDE_API_KEY=sk-ant-YOUR_KEY_HERE
   ```

2. **Important for Expo:** Environment variables must start with `EXPO_PUBLIC_` to be accessible in your Expo app.

3. Never commit this file to git. It's already in `.gitignore`.

### Step 3: Verify Dependencies

The following packages are already in your `package.json`:
- `@reduxjs/toolkit` – state management
- `react-redux` – Redux bindings
- `@react-navigation/*` – navigation

No additional installs needed.

### Step 4: Test the Feature

```bash
npm start
```

1. Open Expo Go on your iPhone
2. Scan the QR code
3. Navigate to the **Fathers** tab (💬)
4. Try asking: "What is theosis?"

---

## How It Works

### User Flow

```
User Enters Question
        ↓
ChatWithFathersScreen captures input
        ↓
Calls sendMessageToFathers() via Claude API
        ↓
API sends message + patristic system prompt to Claude
        ↓
Claude responds with theologically grounded answer
        ↓
Response stored in Redux (chat history)
        ↓
Message displays with source citations
```

### Technical Architecture

#### 1. **ChatWithFathersScreen.tsx** (UI Layer)
- Displays chat interface
- Handles message input
- Shows conversation history
- Manages loading states

#### 2. **patristic-ai-service.ts** (API Integration)
- Sends requests to Claude API
- Builds context from conversation history
- Extracts source citations from responses
- Error handling

#### 3. **chatSlice.ts** (State Management)
- Stores messages in Redux
- Persists chat history
- Manages loading/error states

#### 4. **RootNavigator.tsx** (Navigation)
- Adds "Fathers" tab to bottom navigation
- Routes to ChatWithFathersScreen

---

## System Prompt (The "Patristic Voice")

The app uses a custom system prompt that instructs Claude to:

✅ **Speak as the Church Fathers** (1st-7th centuries)
✅ **Ground responses in theosis** as the goal of Christian life
✅ **Use patristic categories**: apophatic/kataphatic, essence/energies, deification
✅ **Cite specific Fathers**: Athanasius, Gregory of Nazianzus, Maximus, John of Damascus, Irenaeus
✅ **Emphasize liturgical and practical application**
✅ **Avoid modern Western theology** unless drawing a contrast

Example prompt behavior:

| User Question | Expected Response |
|---|---|
| "What is theosis?" | Ground in Athanasius's "God became man..." + explain deification through grace + cite other Fathers |
| "How do I pray?" | Explain hesychasm, interiorization, liturgical prayer, ascetic struggle |
| "What is kenosis?" | Explain Christ's self-emptying + how it becomes the pattern for human transformation |

---

## Customization

### Change the System Prompt

Edit `src/services/patristic-ai-service.ts`:

```typescript
const PATRISTIC_SYSTEM_PROMPT = `
// Your custom instructions here
`;
```

### Add More Context from Your Books

Embed excerpts from your patristic theology books directly into the system prompt:

```typescript
const PATRISTIC_SYSTEM_PROMPT = `
You are speaking as the Church Fathers...

**From "From Modern Shadows to an Ancient Light":**
[Add key insights from your book]

**From "Gospel of John - Patristic Theology":**
[Add theological framework]

...
`;
```

### Adjust API Model or Parameters

In `patristic-ai-service.ts`:

```typescript
{
  model: 'claude-3-5-sonnet-20241022',  // Can upgrade to claude-3-opus
  max_tokens: 1024,                     // Adjust response length
  temperature: 0.7,                     // Adjust creativity (0=precise, 1=creative)
}
```

---

## Cost Breakdown

### Per-Message Costs (Claude 3.5 Sonnet)
- Input: ~$0.003 per 1K tokens
- Output: ~$0.015 per 1K tokens
- Average message: 500 input tokens + 300 output tokens = ~$0.006

### Monthly Estimates
- 10 messages/month: ~$0.06 (covered by $0.99/month subscription)
- 100 messages/month: ~$0.60 (covered)
- 500 messages/month: ~$3.00 (monitor usage)

### How to Monitor Costs
1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Click **Usage** tab
3. Set date range to current month
4. View API calls and estimated costs

### Cost Optimization
- Longer conversations = fewer tokens (context reuse)
- Offline fallback for common questions
- Rate limiting per user (optional)
- Pre-cached responses for top 10 questions

---

## Offline Support (Future Enhancement)

Pre-cached common responses are ready in `patristic-ai-service.ts`:

```typescript
export const COMMON_PATRISTIC_RESPONSES = {
  theosis: "...",
  kenosis: "...",
  liturgy: "...",
};
```

To enable offline mode:
1. Store `COMMON_PATRISTIC_RESPONSES` in local Realm database
2. When API fails, check cache first
3. Show notice: "Using cached patristic wisdom"

---

## Troubleshooting

### "API Key Error" or "401 Unauthorized"
- ❌ API key is missing or invalid
- ✅ Go to [Anthropic Console](https://console.anthropic.com/), create a new key
- ✅ Update `.env` file with correct key
- ✅ Restart Expo (`npm start`)

### "API Rate Limited"
- ❌ Too many requests in a short time
- ✅ Wait 60 seconds before retrying
- ✅ Consider adding rate limiting to the app

### "Response is not patristic enough"
- ❌ System prompt needs refinement
- ✅ Add more specific patristic sources to the prompt
- ✅ Include quotes or paraphrases from the Fathers

### "Chat not saving history"
- ❌ Redux store not persisted
- ✅ Ensure `redux-persist` is properly configured in `App.tsx`
- ✅ Check that `store.ts` exports persist configuration

---

## Security Best Practices

✅ **Never commit `.env` file** (already in `.gitignore`)
✅ **Rotate API key periodically** in Anthropic Console
✅ **Monitor API usage** for unusual activity
✅ **Don't expose API key** in public repos or logs
✅ **Consider API key rate limiting** if deploying publicly

---

## Example Conversations

### Example 1: User Asks About Theosis

**User:** "What is theosis and how does it relate to salvation?"

**Expected Response:**
> Theosis, or deification, is the supreme goal of the Christian life in the patristic tradition. Saint Athanasius of Alexandria wrote the words that capture the heart of this mystery: "God became man so that man might become god." This is the promise of the Gospel—not salvation as escape from material existence, but as *transformation* into the very life of God by grace.
>
> In the theology of the Fathers, theosis is not deification in essence (we do not become God by nature), but *participation in the divine energies*. Through Christ's Incarnation, Death, and Resurrection, human nature is assumed, healed, and elevated. By grace and cooperation with the Holy Spirit, we grow into the likeness of Christ, becoming what He is by nature—God—while remaining what we are by nature—human.
>
> — Athanasius, Maximus the Confessor

### Example 2: User Asks About Prayer

**User:** "How should I pray according to the Church Fathers?"

**Expected Response:**
> The Fathers teach that prayer is not merely petition or recitation, but *unceasing communion with God*. The goal of prayer, rooted in the hesychast tradition, is the interiorization of prayer—the descent of the mind into the heart, where the Name of Jesus becomes a living presence...

---

## Next Steps

1. ✅ Add your Claude API key to `.env`
2. ✅ Test the chat feature in Expo Go
3. ✅ Gather user feedback on response quality
4. ✅ Refine the system prompt with more of your theological insights
5. ✅ Monitor API costs
6. ✅ Consider deploying to App Store with paid subscription

---

## Support

**Claude API Issues?**
- Docs: https://docs.anthropic.com/
- Support: https://support.anthropic.com/

**React Native/Expo Issues?**
- Docs: https://docs.expo.dev/
- Forums: https://forums.expo.dev/

**Questions about your theology?**
- Reference your books: "From Modern Shadows," "Gospel of John - Patristic Theology"
- Refine the system prompt with your insights

---

**Last Updated:** November 30, 2026
**Patristic Mystic App v1.0 + Chat with the Fathers Feature**
