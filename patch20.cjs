const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /  const \[selectedPath, setSelectedPath\] = useState\<'topup' \| 'referral' \| null\>\(null\);/,
  `  const [selectedPath, setSelectedPath] = useState<'topup' | 'referral' | null>(() => {
    const saved = localStorage.getItem('gigworker_referral_path');
    return saved ? (saved as 'topup' | 'referral') : null;
  });

  React.useEffect(() => {
    if (selectedPath) {
      localStorage.setItem('gigworker_referral_path', selectedPath);
    } else {
      localStorage.removeItem('gigworker_referral_path');
    }
  }, [selectedPath]);`
);

fs.writeFileSync('src/App.tsx', code);
