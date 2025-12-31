# QuickEKYC API Key Problem - Solution

## समस्या (Problem):
सध्याची API key **"1d361d1c-fc30-4240-9e68-8247980c7168"** काम करत नाही.
Error येतो: **"401 Unauthorized Access"**

## कारण (Reason):
1. API key expired असू शकतो
2. API key बरोबर नसेल
3. Account inactive असू शकतो
4. Credits संपले असतील

---

## उपाय (Solution):

### Option 1: QuickEKYC वर नवीन Account बनवा

#### Step 1: QuickEKYC Website वर जा
🔗 Website: https://quickekyc.com/

#### Step 2: Sign Up / Login करा
- Email आणि password ने account बनवा
- अथवा existing account login करा

#### Step 3: API Key Generate करा
1. Dashboard मध्ये जा
2. "API Keys" section शोधा
3. New API Key generate करा
4. Key copy करा

#### Step 4: Credits Check करा
- API calls साठी credits असणे गरजेचे
- Credits नसतील तर recharge करा

#### Step 5: API Key Update करा
```bash
# File: /server/quickekyc-proxy.js
# Line 13 वर:

const API_KEY = "YOUR_NEW_API_KEY_HERE";
```

#### Step 6: Server Restart करा
```bash
# Terminal मध्ये (Ctrl+C करून)
npm start
```

---

### Option 2: अन्य Aadhar Verification Service वापरा

QuickEKYC चा alternative:

#### 1. **Surepass** (Popular)
- Website: https://surepass.io/
- Aadhar verification API
- Easy integration

#### 2. **SignDesk**
- Website: https://www.signdesk.in/
- Government approved
- Good pricing

#### 3. **AuthBridge**
- Website: https://authbridge.com/
- Enterprise solution
- Reliable

---

## सध्या काय करायचं? (What to do now?)

### तात्पुरता उपाय (Temporary Solution):

मी **Development Mode** पुन्हा चालू करू का? याने:
- तुम्ही testing करू शकता
- OTP manually "123456" वापरा
- Banking details unlock होतील
- Profile complete होईल

**पण हे फक्त testing साठी आहे - production मध्ये real API key लागेल!**

---

## Production साठी Recommended Steps:

### 1. QuickEKYC Support ला संपर्क करा
📧 Email: support@quickekyc.com
- API key का काम करत नाही ते विचारा
- New key मागा
- Credits check करा

### 2. Documentation तपासा
📖 Docs: https://quickekyc.com/documentation
- API key format बरोबर आहे का?
- Authorization header बरोबर आहे का?
- Request format योग्य आहे का?

### 3. Account Status तपासा
- Dashboard मध्ये login करा
- Active subscription आहे का?
- API limits आहेत का?

---

## Testing साठी Dev Mode परत चालू करायचं का?

तुम्हाला सांगा - मी dev mode चालू करू?
- YES → Testing होईल, manual OTP "123456"
- NO → Real API key मिळेपर्यंत wait करा

**तुमची Choice काय आहे?**
