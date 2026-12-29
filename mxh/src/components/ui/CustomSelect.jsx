import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

// Component Select-Option thông minh: tự lật lên trên nếu gần đáy khung + hỗ trợ Avatar, Ảnh, Icon, Emoji
function CustomSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Chọn...',
  disabled = false,
  compact = false,
  ariaLabel = 'Chọn mục',
}) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const wrapRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || null;

  // Đóng menu khi bấm ra ngoài hoặc nhấn phím Esc
  useEffect(() => {
    if (!open) return undefined;

    function handleClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Tính khoảng trống trên/dưới để tự động mở lên trên khi ở sát đáy popup
  function handleToggle() {
    if (disabled) return;
    if (!open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      const scrollParent = wrapRef.current.closest('.tk-modal-body');
      const containerBottom = scrollParent
        ? scrollParent.getBoundingClientRect().bottom
        : window.innerHeight;
      const containerTop = scrollParent
        ? scrollParent.getBoundingClientRect().top
        : 0;

      const spaceBelow = containerBottom - rect.bottom;
      const spaceAbove = rect.top - containerTop;
      setOpenUp(spaceBelow < 210 && spaceAbove > spaceBelow);
    }
    setOpen((v) => !v);
  }

  function renderVisual(opt) {
    if (!opt) return null;

    if (opt.avatar) {
      return (
        <img
          src={opt.avatar}
          alt={opt.label}
          className={`tk-cselect-thumb ${opt.thumbShape === 'rounded' ? 'is-rounded' : ''}`}
        />
      );
    }

    if (opt.emoji) {
      return <span className="tk-cselect-emoji">{opt.emoji}</span>;
    }

    if (opt.icon) {
      const Icon = opt.icon;
      return (
        <span
          className="tk-cselect-icon"
          style={
            opt.color
              ? { color: opt.color, backgroundColor: opt.bg || '#eff6ff' }
              : undefined
          }
        >
          <Icon size={14} />
        </span>
      );
    }

    return null;
  }

  return (
    <div
      ref={wrapRef}
      className={`tk-cselect ${open ? 'is-open' : ''} ${openUp ? 'is-up' : ''} ${compact ? 'is-compact' : ''}`}
    >
      <button
        type="button"
        className="tk-cselect-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={handleToggle}
      >
        <span className="tk-cselect-value">
          {selectedOption ? (
            <>
              {renderVisual(selectedOption)}
              <span className="tk-cselect-text">
                <strong>{selectedOption.label}</strong>
                {selectedOption.subLabel && (
                  <small>{selectedOption.subLabel}</small>
                )}
              </span>
            </>
          ) : (
            <span className="tk-cselect-placeholder">{placeholder}</span>
          )}
        </span>
        <ChevronDown size={16} className="tk-cselect-arrow" />
      </button>

      {open && (
        <div
          className={`tk-cselect-menu ${openUp ? 'is-up' : ''}`}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`tk-cselect-option ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange?.(opt.value);
                  setOpen(false);
                }}
              >
                <span className="tk-cselect-option-left">
                  {renderVisual(opt)}
                  <span className="tk-cselect-text">
                    <strong>{opt.label}</strong>
                    {opt.subLabel && <small>{opt.subLabel}</small>}
                  </span>
                </span>
                {isSelected && <Check size={15} className="tk-cselect-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CustomSelect;
