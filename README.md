# Vetri Chicken Stall - Billing System (வெற்றி சிக்கன் ஸ்டால் - பில்லிங் சிஸ்டம்)

ஒரு நவீன மற்றும் எளிய சிக்கன் கடை பில்லிங் மென்பொருள். (A modern and lightweight chicken shop billing web application with a Node.js Express backend). It persists daily rates and bills history on the server inside JSON files.

---

## 🌟 அம்சங்கள் / Features

1. **தினசரி விலை நிர்ணயம் (Daily Rates Settings)**:
   - பிராய்லர், நாட்டுக்கோழி, வான்கோழி, காடை ஆகியவற்றின் இன்றைய விலையை எளிதாக மாற்றியமைக்கலாம். இது சர்வரில் `data/rates.json` கோப்பில் சேமிக்கப்படும்.
2. **பில்லிங் கணக்கீடு (Dynamic Billing)**:
   - எடையை (Kg) தட்டச்சு செய்யும்போது உடனடியாக பில் தொகை கணக்கிடப்படும்.
   - காடை (Quail) போன்றவற்றை எண்ணிக்கையில் (Pcs) கணக்கிடலாம்.
   - தள்ளுபடி (Discount %) வசதியும் உண்டு.
3. **தெர்மல் பிரிண்ட் வடிவமைப்பு (Thermal POS Receipt)**:
   - "Print Bill" பட்டனை அழுத்தினால், நேரடியாக POS thermal printer (80mm) அளவிற்கு தகுந்தவாறு பில் அச்சிடப்படும். மற்ற பக்க கூறுகள் (Buttons/Forms) மறைக்கப்படும்.
4. **விற்பனை டேஷ்போர்டு (Daily Sales Dashboard)**:
   - இன்று நடந்த மொத்த விற்பனை தொகை மற்றும் ஒவ்வொரு கோழி வகையிலும் எத்தனை கிலோ விற்றுள்ளது என்ற விவரங்கள் உடனுக்குடன் காட்டப்படும்.
5. **பில் வரலாறு (Bills History)**:
   - பழைய பில்களைக் காணலாம், மீண்டும் பிரிண்ட் (Reprint) செய்யலாம் அல்லது தேவைப்பட்டால் நீக்கலாம் (Delete). இது சர்வரில் `data/bills.json` கோப்பில் சேமிக்கப்படும்.
6. **இருண்ட/ஒளி பயன்முறை (Dark/Light Mode)**:
   - உங்களுக்கு ஏற்றவாறு திரையின் வெளிச்சத்தை மாற்றிக் கொள்ளலாம்.

---

## 🚀 எவ்வாறு இயக்குவது? / How to Run?

இந்த பில்லிங் சிஸ்டத்தை உங்கள் கணினியில் இயக்க பின்வரும் எளிய வழிமுறைகளைப் பின்பற்றவும்:

### 1. தேவைகள் (Prerequisites)
உங்கள் கணினியில் [Node.js](https://nodejs.org/) நிறுவப்பட்டிருக்க வேண்டும்.

### 2. ரன் செய்வதற்கான கட்டளைகள் (Run Commands)
உங்கள் Terminal-ல் (Command Prompt / PowerShell) இந்தத் திட்டத்தின் கோப்புறைக்குச் சென்று (`sample 2`), பின்வரும் கட்டளைகளை இயக்கவும்:

```bash
# 1. தேவையான dependencies-ஐ நிறுவுங்கள் (Install dependencies)
npm install

# 2. பில்லிங் சர்வரைத் தொடங்குங்கள் (Start the server)
npm start
```

### 3. பிரவுசரில் திறக்கவும்
சர்வர் தொடங்கப்பட்டதும், உங்கள் பிரவுசரைத் திறந்து **`http://localhost:3000/`** என்ற முகவரிக்குச் செல்லவும்.

---

## 🛠️ GitHub-ல் பதிவேற்றம் செய்வது எப்படி? / How to Push to GitHub?

இந்த திட்டத்தை உங்கள் GitHub கணக்கில் பதிவேற்ற (push செய்ய) கீழே உள்ள எளிய வழிமுறைகளைப் பின்பற்றவும்:

### Step 1: GitHub-ல் புதிய Repository ஒன்றை உருவாக்கவும்
1. [GitHub Website](https://github.com/) சென்று உங்கள் கணக்கில் உள்நுழையவும்.
2. வலது மேல் மூலையில் உள்ள **`+`** ஐகானை கிளிக் செய்து **New repository** என்பதைத் தேர்ந்தெடுக்கவும்.
3. Repository name-ஆக **`vetri-chicken-billing`** என கொடுக்கவும்.
4. README, .gitignore ஆகியவற்றைத் தேர்ந்தெடுக்க வேண்டாம் (ஏனெனில் அவை ஏற்கனவே இந்தத் திட்டத்தில் உள்ளன), நேரடியாக **Create repository** பட்டனை அழுத்தவும்.

### Step 2: உங்கள் கணினியில் Git Remote-ஐ இணைக்கவும்
உங்கள் கணினியில் Terminal திறந்து, இந்த கோப்புறைக்கு வந்து (`sample 2`) பின்வரும் கட்டளைகளை இயக்கவும்:

```bash
# 1. கோப்புகளை ஆட் செய்து கமிட் செய்யவும்
git add .
git commit -m "Add Node.js backend server and billing logic"

# 2. பிரான்ச்சை 'main' என மாற்றவும்
git branch -M main

# 3. உங்கள் GitHub Repository URL-ஐ இணைக்கவும் (கீழே உள்ள URL-க்கு பதில் உங்களது GitHub URL-ஐ மாற்றவும்)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/vetri-chicken-billing.git

# 4. கோப்புகளை GitHub-ல் பதிவேற்றவும் (push)
git push -u origin main
```

---

## 📂 திட்ட கோப்பு கட்டமைப்பு / File Structure

```text
sample 2/
├── data/
│   ├── rates.json    # இன்றைய விலை நிலவரங்கள் (Daily Rates database)
│   └── bills.json    # பில் விற்பனை வரலாறுகள் (Transactions database)
├── index.html        # பில்லிங் வடிவமைப்பு (Frontend Layout)
├── styles.css        # வடிவமைப்பு மற்றும் பிரிண்ட் சிஎஸ்எஸ் (Frontend Styles)
├── app.js            # பிரவுசர் லாஜிக் மற்றும் API இணைப்பு (Frontend JS)
├── server.js         # Node.js Express சர்வர் (Backend Server)
├── package.json      # Node.js dependencies கட்டமைப்பு (Package config)
├── .gitignore        # பதிவேற்றத் தேவையில்லாத கோப்புகள் (Git Ignore patterns)
└── README.md         # வழிமுறைக் கோப்பு (Bilingual Guide)
```
