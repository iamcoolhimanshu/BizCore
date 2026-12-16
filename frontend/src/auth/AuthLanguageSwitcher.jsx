import React, { useState, useEffect, useRef } from "react";

const LANGUAGES = [
  { code: "en",    label: "English",    native: "English",    flag: "🇺🇸" },
  { code: "hi",    label: "Hindi",      native: "हिन्दी",    flag: "🇮🇳" },
  { code: "mr",    label: "Marathi",    native: "मराठी",     flag: "🇮🇳" },
  { code: "gu",    label: "Gujarati",   native: "ગુજરાતી",  flag: "🇮🇳" },
  { code: "pa",    label: "Punjabi",    native: "ਪੰਜਾਬੀ",  flag: "🇮🇳" },
  { code: "bn",    label: "Bengali",    native: "বাংলা",     flag: "🇧🇩" },
  { code: "ta",    label: "Tamil",      native: "தமிழ்",    flag: "🇮🇳" },
  { code: "te",    label: "Telugu",     native: "తెలుగు",   flag: "🇮🇳" },
  { code: "kn",    label: "Kannada",    native: "ಕನ್ನಡ",   flag: "🇮🇳" },
  { code: "ml",    label: "Malayalam",  native: "മലയാളം",   flag: "🇮🇳" },
  { code: "ur",    label: "Urdu",       native: "اردو",      flag: "🇵🇰" },
  { code: "ar",    label: "Arabic",     native: "العربية",   flag: "🇸🇦" },
  { code: "fr",    label: "French",     native: "Français",  flag: "🇫🇷" },
  { code: "de",    label: "German",     native: "Deutsch",   flag: "🇩🇪" },
  { code: "es",    label: "Spanish",    native: "Español",   flag: "🇪🇸" },
  { code: "zh-CN", label: "Chinese",    native: "中文",      flag: "🇨🇳" },
  { code: "ja",    label: "Japanese",   native: "日本語",    flag: "🇯🇵" },
  { code: "ko",    label: "Korean",     native: "한국어",    flag: "🇰🇷" },
  { code: "ru",    label: "Russian",    native: "Русский",   flag: "🇷🇺" },
  { code: "pt",    label: "Portuguese", native: "Português", flag: "🇧🇷" },
];

const LS_KEY = "crm_gt_lang";

function getLang() {
  try { return localStorage.getItem(LS_KEY) || "en"; } catch { return "en"; }
}

function applyLang(code) {
  try { localStorage.setItem(LS_KEY, code); } catch {}
  if (code === "en") {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
  } else {
    const val = `/en/${code}`;
    document.cookie = `googtrans=${val}; path=/`;
    document.cookie = `googtrans=${val}; path=/; domain=${window.location.hostname}`;
  }
  window.location.reload();
}

const css = `
.als-wrap { position: relative; display: inline-block; font-family: 'DM Sans', 'Inter', sans-serif; }

.als-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 13px; border-radius: 10px; cursor: pointer;
  background: rgba(255,255,255,0.12); border: 1.5px solid rgba(255,255,255,0.25);
  color: #fff; font-size: 13px; font-weight: 600;
  backdrop-filter: blur(8px);
  transition: background 0.15s, border-color 0.15s;
  user-select: none;
}
.als-btn:hover { background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.5); }
.als-btn.open  { background: rgba(255,255,255,0.22); border-color: rgba(255,255,255,0.55); }

.als-flag  { font-size: 16px; line-height: 1; }
.als-code  { font-size: 11px; font-weight: 800; letter-spacing: 0.06em; opacity: 0.9; }
.als-caret { font-size: 9px; opacity: 0.7; transition: transform 0.18s; }
.als-caret.open { transform: rotate(180deg); }

.als-dropdown {
  position: absolute; top: calc(100% + 8px); right: 0; z-index: 9999;
  background: #fff; border-radius: 16px;
  box-shadow: 0 12px 48px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #E8EDF5; width: 260px; overflow: hidden;
  animation: alsSlideIn 0.15s ease;
}
@keyframes alsSlideIn {
  from { opacity:0; transform: translateY(-6px); }
  to   { opacity:1; transform: translateY(0); }
}

.als-header {
  padding: 14px 18px 12px;
  background: linear-gradient(135deg, #4285F4, #6366F1);
  display: flex; align-items: center; gap: 10px;
}
.als-header-icon { font-size: 18px; }
.als-header-title { color: #fff; font-weight: 700; font-size: 13px; }
.als-header-sub   { color: rgba(255,255,255,0.75); font-size: 10px; margin-top: 1px; }

.als-list {
  max-height: 320px; overflow-y: auto; padding: 4px 0;
}
.als-list::-webkit-scrollbar { width: 4px; }
.als-list::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 4px; }

.als-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 9px 18px; cursor: pointer;
  border-left: 3px solid transparent;
  transition: background 0.1s;
}
.als-item:hover   { background: #F8FAFC; }
.als-item.active  { background: #EFF6FF; border-left-color: #4285F4; }

.als-item-left  { display: flex; align-items: center; gap: 10px; }
.als-item-flag  { font-size: 16px; }
.als-item-label { font-size: 13px; color: #1E293B; }
.als-item.active .als-item-label { font-weight: 700; color: #1E3A8A; }
.als-item-native { font-size: 11.5px; color: #94A3B8; }
.als-item.active .als-item-native { color: #4285F4; font-weight: 600; }

.als-footer {
  padding: 9px 18px; border-top: 1px solid #F1F5F9;
  background: #FAFBFC; text-align: center;
  font-size: 10.5px; color: #94A3B8;
}
`;

export default function AuthLanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(getLang);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = LANGUAGES.find(l => l.code === active) || LANGUAGES[0];
  const displayCode = active === "zh-CN" ? "ZH" : active.slice(0, 2).toUpperCase();

  const handleSelect = (code) => {
    if (code === active) { setOpen(false); return; }
    setActive(code);
    setOpen(false);
    setTimeout(() => applyLang(code), 80);
  };

  return (
    <>
      <style>{css}</style>
      <div className="als-wrap" ref={ref}>
        <div className={`als-btn${open ? " open" : ""}`} onClick={() => setOpen(o => !o)}>
          <span className="als-flag">{current.flag}</span>
          <span className="als-code">{displayCode}</span>
          <span className={`als-caret${open ? " open" : ""}`}>▼</span>
        </div>

        {open && (
          <div className="als-dropdown">
            <div className="als-header">
              <span className="als-header-icon">🌐</span>
              <div>
                <div className="als-header-title">Select Language</div>
                <div className="als-header-sub">Powered by CRM Translator</div>
              </div>
            </div>

            <div className="als-list">
              {LANGUAGES.map(lang => (
                <div
                  key={lang.code}
                  className={`als-item${lang.code === active ? " active" : ""}`}
                  onClick={() => handleSelect(lang.code)}
                >
                  <div className="als-item-left">
                    <span className="als-item-flag">{lang.flag}</span>
                    <span className="als-item-label">{lang.label}</span>
                  </div>
                  <span className="als-item-native">{lang.native}</span>
                </div>
              ))}
            </div>

            <div className="als-footer">Translation may not be 100% accurate</div>
          </div>
        )}
      </div>
    </>
  );
}