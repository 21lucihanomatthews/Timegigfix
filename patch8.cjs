const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /setReferralProfit\(prev => prev \+ \(req\.amountValue \* 0\.1\)\); \/\/ Simulate 10% referral cut/,
  `setReferralProfit(prev => prev + (req.amountValue * 0.25)); // 25% referral topup bonus added to referral profit`
);

fs.writeFileSync('src/App.tsx', code);
