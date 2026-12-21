import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  FilePlus,
  FolderOpen,
  Save,
  SaveAll,
  Cpu,
  Usb,
  Play,
  Upload,
  Terminal,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Code2,
  Blocks
} from 'lucide-react';
import { SUPPORTED_BOARDS } from '../../core/boards/boardDefinitions';
import { SerialPortInfo } from '../../core/types';
import deneyapLogo from '../assets/deneyap-logo.png';

interface HeaderProps {
  selectedBoardId: string;
  onSelectBoard: (boardId: string) => void;
  ports: SerialPortInfo[];
  selectedPort: string;
  onSelectPort: (port: string) => void;
  onRefreshPorts: () => void;
  onNewProject: () => void;
  onOpenProject: () => void;
  onSaveProject: () => void;
  onSaveProjectAs: () => void;
  onCompile: () => void;
  onUpload: () => void;
  onToggleSerialMonitor: () => void;
  isCompiling: boolean;
  isUploading: boolean;
  statusText: string;
  statusType: 'idle' | 'working' | 'success' | 'error';
  projectName: string;
  onProjectNameChange: (name: string) => void;
  viewMode: 'blocks' | 'code';
  onToggleViewMode: () => void;
}

const HoverButton: React.FC<{
  onClick: () => void;
  title: string;
  style: React.CSSProperties;
  hoverBg?: string;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ onClick, title, style, hoverBg, disabled, children }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...style,
        ...(hovered && !disabled ? {
          backgroundColor: hoverBg || '#e5e7eb',
          transform: 'translateY(-1px)',
          boxShadow: '0 3px 10px rgba(0,0,0,0.3)'
        } : {}),
        ...(disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {})
      }}
    >
      {children}
    </button>
  );
};

export const Header: React.FC<HeaderProps> = ({
  selectedBoardId,
  onSelectBoard,
  ports,
  selectedPort,
  onSelectPort,
  onRefreshPorts,
  onNewProject,
  onOpenProject,
  onSaveProject,
  onSaveProjectAs,
  onCompile,
  onUpload,
  onToggleSerialMonitor,
  isCompiling,
  isUploading,
  statusText,
  statusType,
  projectName,
  onProjectNameChange,
  viewMode,
  onToggleViewMode
}) => {
  // Üst bar sığmazsa önce dosya düğmelerinin yazıları, sonra "Seri Monitör" yazısı,
  // en son durum yazısı gizlenir. Ekran ölçeklemesinden (%125, %150) bağımsız çalışır.
  const headerRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const fit = () => {
      for (let level = 0; level <= 5; level++) {
        el.dataset.compact = String(level);
        if (el.scrollWidth <= el.clientWidth + 1) break;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [statusText, projectName, ports, selectedPort, selectedBoardId, viewMode]);

  return (
    <header
      ref={headerRef}
      className="app-header"
      style={{
        overflow: 'hidden',
        height: '58px',
        background: '#ffffff',
        borderTop: '3px solid #a3161a',
        borderBottom: '1px solid #d5d9df',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 10px',
        gap: '8px'
      }}
    >
      {/* Brand & Project Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div className="app-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <img
            src={deneyapLogo}
            alt="Deneyap Blok IDE"
            style={{
              width: '36px',
              height: '36px',
              objectFit: 'contain',
              borderRadius: '8px',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
            }}
          />
          <div className="hdr-title">
            <div style={{
              fontWeight: 'bold',
              fontSize: '15px',
              color: '#fff',
              letterSpacing: '0.5px',
              background: 'linear-gradient(90deg, #e74c3c, #f39c12, #3498db)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Deneyap Blok IDE
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '30px', backgroundColor: '#e2e5ea' }} />

        {/* Mode Switcher: Blok vs Kod */}
        <button
          onClick={onToggleViewMode}
          title={viewMode === 'blocks' ? 'Normal Kod Yazma Moduna Geç (C++ Editörü)' : 'Blok Editörüne Dön'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s ease-in-out',
            backgroundColor: viewMode === 'code' ? '#dc2626' : '#f3f4f6',
            color: viewMode === 'code' ? '#ffffff' : '#1f2937',
            border: viewMode === 'code' ? '1px solid #ef4444' : '1px solid #d1d5db',
            boxShadow: viewMode === 'code' ? '0 0 12px rgba(220, 38, 38, 0.45)' : 'none'
          }}
        >
          {viewMode === 'code' ? (
            <>
              <Blocks size={15} color="#ffffff" />
              <span className="hdr-label-xs">🧩 Blok Modu</span>
            </>
          ) : (
            <>
              <Code2 size={15} color="#0284c7" />
              <span className="hdr-label-xs">Kod Yaz</span>
            </>
          )}
        </button>

        {/* Divider */}
        <div style={{ width: '1px', height: '30px', backgroundColor: '#e2e5ea' }} />

        {/* Project name input */}
        <input
          type="text"
          value={projectName}
          onChange={(e) => onProjectNameChange(e.target.value)}
          placeholder="Proje Adı"
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            padding: '5px 10px',
            color: '#1f2937',
            fontSize: '12px',
            outline: 'none',
            width: '115px',
            transition: 'border-color 0.2s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#0284c7'}
          onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
        />

        {/* File Actions */}
        <div style={{ display: 'flex', gap: '4px' }}>
          <HoverButton onClick={onNewProject} title="Yeni Proje" style={btnStyle}>
            <FilePlus size={15} />
            <span className="hdr-label">Yeni</span>
          </HoverButton>
          <HoverButton onClick={onOpenProject} title="Proje Aç (.dblock)" style={btnStyle}>
            <FolderOpen size={15} />
            <span className="hdr-label">Aç</span>
          </HoverButton>
          <HoverButton onClick={onSaveProject} title="Projeyi Kaydet" style={btnStyle}>
            <Save size={15} />
            <span className="hdr-label">Kaydet</span>
          </HoverButton>
          <HoverButton onClick={onSaveProjectAs} title="Farklı Kaydet" style={btnStyle}>
            <SaveAll size={15} />
            <span className="hdr-label">Farklı Kaydet</span>
          </HoverButton>
        </div>
      </div>

      {/* Board & Port Selectors */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Board Select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cpu size={16} color="#00d2d3" />
          <select
            value={selectedBoardId}
            onChange={(e) => onSelectBoard(e.target.value)}
            style={selectStyle}
          >
            {SUPPORTED_BOARDS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Port Select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Usb size={16} color="#54a0ff" />
          <select
            value={selectedPort}
            onChange={(e) => onSelectPort(e.target.value)}
            style={{ ...selectStyle, maxWidth: '160px' }}
          >
            <option value="">Port Seçilmedi</option>
            {ports.map((p) => (
              <option key={p.path} value={p.path}>
                {p.friendlyName || p.path}
              </option>
            ))}
          </select>
          <HoverButton
            onClick={onRefreshPorts}
            title="Portları Yenile"
            style={{ ...btnStyle, padding: '6px' }}
          >
            <RefreshCw size={13} />
          </HoverButton>
        </div>
      </div>

      {/* Compile, Upload, Monitor & Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <HoverButton
          onClick={onCompile}
          disabled={isCompiling || isUploading}
          title="Kodu Derle"
          style={{
            ...actionBtnStyle,
            backgroundColor: isCompiling ? '#576574' : '#10ac84'
          }}
          hoverBg="#0d9270"
        >
          {isCompiling ? <Loader2 size={16} className="spin" /> : <Play size={16} />}
          Derle
        </HoverButton>

        <HoverButton
          onClick={onUpload}
          disabled={isCompiling || isUploading}
          title="Karta Yükle"
          style={{
            ...actionBtnStyle,
            backgroundColor: isUploading ? '#576574' : '#ee5253'
          }}
          hoverBg="#d44040"
        >
          {isUploading ? <Loader2 size={16} className="spin" /> : <Upload size={16} />}
          Yükle
        </HoverButton>

        <HoverButton
          onClick={onToggleSerialMonitor}
          title="Seri Monitör"
          style={{
            ...actionBtnStyle,
            backgroundColor: '#2e86de'
          }}
          hoverBg="#2470c0"
        >
          <Terminal size={16} />
          <span className="hdr-label-sm">Seri Monitör</span>
        </HoverButton>

        {/* Status Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: '20px',
            backgroundColor:
              statusType === 'error'
                ? 'rgba(238, 82, 83, 0.15)'
                : statusType === 'success'
                ? 'rgba(16, 172, 132, 0.15)'
                : statusType === 'working'
                ? 'rgba(255, 159, 67, 0.15)'
                : '#f3f4f6',
            border: `1px solid ${
              statusType === 'error'
                ? '#ee5253'
                : statusType === 'success'
                ? '#10ac84'
                : statusType === 'working'
                ? '#ff9f43'
                : '#d1d5db'
            }`,
            fontSize: '11px',
            fontWeight: 500,
            color:
              statusType === 'error'
                ? '#ff6b6b'
                : statusType === 'success'
                ? '#1dd1a1'
                : statusType === 'working'
                ? '#feca57'
                : '#4b5563',
            transition: 'all 0.3s ease'
          }}
        >
          {statusType === 'working' && <Loader2 size={13} className="spin" />}
          {statusType === 'success' && <CheckCircle2 size={13} />}
          {statusType === 'error' && <AlertCircle size={13} />}
          {statusType === 'idle' && (
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10ac84' }} />
          )}
          <span className="hdr-status" title={statusText}>{statusText}</span>
        </div>
      </div>
    </header>
  );
};

const btnStyle: React.CSSProperties = {
  backgroundColor: '#f3f4f6',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  color: '#1f2937',
  padding: '7px 10px',
  fontSize: '13px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  transition: 'all 0.2s ease'
};

const actionBtnStyle: React.CSSProperties = {
  border: 'none',
  borderRadius: '8px',
  color: '#ffffff',
  padding: '8px 14px',
  fontSize: '13px',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  transition: 'all 0.2s ease'
};

const selectStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  color: '#1f2937',
  padding: '6px 8px',
  fontSize: '12px',
  outline: 'none',
  cursor: 'pointer'
};
