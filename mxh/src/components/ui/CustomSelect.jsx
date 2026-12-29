import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

// Component Select-Option thông minh: tự lật lên trên nếu gần đáy khung + hỗ trợ chọn 1 hoặc nhiều (multiple)
function CustomSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Chọn...',
  disabled = false,
  compact = false,
  multiple = false,
  ariaLabel = 'Chọn mục',
}) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const wrapRef = useRef(null);

  const selectedValues = multiple
    ? Array.isArray(value)
      ? value
      : []
    : [];
  const selectedOption = !multiple
    ? options.find((opt) => opt.value === value) || null
    : null;
  const selectedMultiOptions = multiple
    ? options.filter((opt) => selectedValues.includes(opt.value))
    : [];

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

  function handleOptionClick(optValue) {
    if (!multiple) {
      onChange?.(optValue);
      setOpen(false);
      return;
    }

    // Chế độ chọn nhiều: tích / bỏ tích từng mục mà không đóng menu
    const exists = selectedValues.includes(optValue);
    const nextValues = exists
      ? selectedValues.filter((v) => v !== optValue)
      : [...selectedValues, optValue];
    onChange?.(nextValues);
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
          {multiple ? (
            selectedMultiOptions.length > 0 ? (
              <>
                <span className="tk-cselect-stack">
                  {selectedMultiOptions.slice(0, 3).map((opt) => (
                    <img
                      key={String(opt.value)}
                      src={opt.avatar}
                      alt={opt.label}
                      className="tk-cselect-stack-img"
                    />
                  ))}
                </span>
                <span className="tk-cselect-text">
                  <strong>
                    Đã chọn {selectedMultiOptions.length} ảnh
                  </strong>
                  <small>
                    {selectedMultiOptions.map((o) => o.label).join(', ')}
                  </small>
                </span>
              </>
            ) : (
              <span className="tk-cselect-placeholder">{placeholder}</span>
            )
          ) : selectedOption ? (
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
          aria-multiselectable={multiple || undefined}
          aria-label={ariaLabel}
        >
          {options.map((opt) => {
            const isSelected = multiple
              ? selectedValues.includes(opt.value)
              : opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`tk-cselect-option ${isSelected ? 'is-selected' : ''}`}
                onClick={() => handleOptionClick(opt.value)}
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
