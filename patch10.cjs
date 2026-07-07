const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /import \{ Home, Users, Gift, User, ShieldAlert, Menu, Bell, TrendingUp, Wallet, CheckCircle2, Circle, Plus, MessageCircle, ArrowUpRight, ArrowDownLeft, History, Award, DollarSign, CreditCard, ChevronRight, Copy, Check, Clock, LogOut, Settings, BellOff, VolumeX, Volume2 \} from 'lucide-react';/,
  `import { Home, Users, Gift, User, ShieldAlert, Menu, Bell, TrendingUp, Wallet, CheckCircle2, Circle, Plus, MessageCircle, ArrowUpRight, ArrowDownLeft, History, Award, DollarSign, CreditCard, ChevronRight, Copy, Check, Clock, LogOut, Settings, BellOff, VolumeX, Volume2, X } from 'lucide-react';`
);

fs.writeFileSync('src/App.tsx', code);
