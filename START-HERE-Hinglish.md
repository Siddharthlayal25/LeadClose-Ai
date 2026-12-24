# LeadClose-AI — Start Here (Hinglish Guide)

Is folder ke andar poora starter project hai. Aapko `create-next-app` chalakar naya project banane ki zaroorat nahi hai. Bas is folder ko Cursor mein open karke setup steps follow karein.

> **Important:** Ye full-stack MVP foundation hai. Isko real customers ke liye launch karne se pehle Supabase aur Groq configure karein, app ko local run karke test karein, phir Cloudflare par deploy karein. ZIP mein koi aapki API key ya password nahi hai.

## 1. ZIP extract karke Cursor mein open karein

1. `LeadClose-AI-Full-Stack.zip` ko Windows mein right-click karke **Extract All** karein.
2. Cursor open karein.
3. **File → Open Folder** select karein.
4. Extract hui `LeadClose-AI` folder select karein. Folder ke andar `package.json`, `src`, `supabase` aur `README.md` dikhne chahiye.
5. Cursor mein **Terminal → New Terminal** open karein.

## 2. Supabase database aur login setup karein

1. Supabase par ek naya project create karein.
2. Project ke **SQL Editor** mein jaayein.
3. Is project ki `supabase/migrations/0001_initial_schema.sql` file open karein.
4. File ka poora SQL copy karke Supabase SQL Editor mein paste karein aur **Run** dabayein.
5. Supabase ke **Project Settings → API** se Project URL, anon/publishable key aur service-role key copy karein.
6. Supabase **Authentication → URL Configuration** mein local testing ke liye Site URL `http://localhost:3000` set karein.
7. Email confirmation/reset emails ke liye Supabase email provider/SMTP configure karein. Development ke dauran Supabase ke test email flow ka use ho sakta hai.

**Service-role key secret hai. Isko kisi ko na bhejein aur GitHub par upload na karein.**

## 3. Groq API key lein

Groq account mein API key create karein. API key ko sirf `.env.local` mein rakhein. Is file ko GitHub par upload nahi karna hai.

## 4. `.env.local` file banayein

Project ke root mein (jahan `package.json` hai) `.env.local` naam ki file banayein. `YOUR_...` values ko apni real credentials se replace karein:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=false
```

Google Login abhi optional hai. Google OAuth ko Supabase mein configure karne ke baad hi `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true` karein.

## 5. Website apne computer par run karein

Cursor Terminal mein ek-ek command chalayein:

```powershell
npm install
```

```powershell
npm run dev
```

Browser mein `http://localhost:3000` open karein.

Test flow:

1. `/signup` par apna test account banayein.
2. Supabase email confirmation required ho toh email confirm karke `/login` se login karein.
3. `/dashboard/agents/new` mein apne business ki asli details se agent banayein.
4. Agents page se public link open karein.
5. Apne test data ke saath chat karein.
6. Dashboard ke Conversations aur Leads sections mein check karein ki records save hue.
7. `/dashboard/feedback` par signup/login experience ke baare mein honest feedback dein.

## 6. GitHub par project upload karein

1. GitHub par `leadclose-ai` naam ka **private repository** create karein.
2. Cursor Terminal mein project root se ye commands chalayein. `YOUR_GITHUB_USERNAME` ko apne GitHub username se replace karein:

```powershell
git init
git add .
git commit -m "Initial LeadClose-AI full-stack MVP"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/leadclose-ai.git
git push -u origin main
```

Agar Git aapse name/email maange toh apna Git commit name/email set karein. `.gitignore` `.env.local` ko ignore karta hai, phir bhi `git status` check karein aur `.env.local` ko kabhi add na karein.

## 7. Cloudflare par deploy karein

Ye project Next.js 15 ko preserve karta hai aur OpenNext adapter use karta hai. Cloudflare ke docs new Next.js projects ke liye vinext ko recommend karte hain; Next.js 15 project ke liye yahan OpenNext configuration di gayi hai. Deployment se pehle Cloudflare/OpenNext ki latest guide check karein.

1. Cloudflare account banayein aur Cursor Terminal mein:

```powershell
npx wrangler login
```

2. Cloudflare build ke samay `NEXT_PUBLIC_` values build environment mein available honi chahiye. PowerShell mein (real values daal kar) ye set karein:

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY"
$env:NEXT_PUBLIC_ENABLE_GOOGLE_AUTH="false"
npm run cf:build
```

3. Local Worker preview:

```powershell
npm run cf:preview
```

4. Cloudflare Worker ke private credentials encrypted secrets ke roop mein add karein:

```powershell
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put GROQ_API_KEY
```

Command chalne par terminal secret maangega. Value paste karein. Dono private keys ko GitHub repo mein mat rakhein.

5. Deploy:

```powershell
npm run cf:deploy
```

GitHub integration se auto-deploy configure karna ho toh Cloudflare Workers dashboard mein Git repository connect karein aur build environment mein public Supabase values set karein. Private service-role aur Groq keys ko Worker secrets mein set karein.

## 8. Login/session behaviour

- Signup ke baad user apna workspace use karega.
- Same browser mein valid session hone par landing page se dashboard par redirect hoga.
- Protected dashboard use karne par 14-day inactivity timer refresh hota hai.
- 14 din tak dashboard activity na ho toh activity cookie expire hogi aur next dashboard visit par login maanga jayega.
- Naya device/browser ya private/incognito window alag session hota hai, wahan login chahiye.
- Customer jo public AI agent se baat karte hain unko LeadClose-AI account banane ki zaroorat nahi. Unki conversations aur captured leads business ke Supabase database mein save hoti hain.

## 9. Abhi kya complete nahi hai

- Payments/Stripe/Razorpay checkout connected nahi hai.
- Google OAuth optional hai; provider configuration chahiye.
- Real-time charts/time-series analytics abhi nahi hain; dashboard stored totals dikhata hai.
- Teams, client sub-workspaces, role management aur billing limits abhi nahi hain.
- Public chat ke liye durable rate limiting/anti-abuse controls production launch se pehle add karne honge.
- Email delivery ke liye production SMTP configure karna hoga.
- npm install, type-check, Next.js production build aur Cloudflare deploy ko is environment mein verify nahi kiya ja saka; apne computer par test karein.

**Kabhi bhi `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, ya `GROQ_API_KEY` GitHub par upload na karein.**
