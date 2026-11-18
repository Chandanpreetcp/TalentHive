import React, { useRef } from 'react';
import { Award, Printer, X, ShieldCheck, Share2 } from 'lucide-react';

export const CertificateModal = ({
  isOpen,
  onClose,
  recipientName = 'Aman Sharma',
  programTitle = 'Full-Stack Distributed Systems Masterclass',
  programType = 'Training Cohort', // 'Training Cohort' | 'Course Certification'
  field = 'Software Engineering',
  issueDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  credentialId = 'TH-CERT-2026-894102',
  instructor = 'TalentHive Faculty',
}) => {
  const certificateRef = useRef(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/verify/${credentialId}`;
    navigator.clipboard?.writeText(url);
    alert(`Credential verification link copied: ${url}`);
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 1000, padding: '20px', overflowY: 'auto' }}>
      <div style={{
        maxWidth: '860px',
        width: '100%',
        margin: 'auto',
        background: '#fff',
        borderRadius: '16px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
        overflow: 'hidden',
        border: '1px solid #e5e5e5',
        animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}>
        {/* Modal Top Control Bar (Hidden on print) */}
        <div className="no-print" style={{
          padding: '16px 24px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#fafafa',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="#16a34a" />
            <span style={{ fontWeight: 600, fontSize: '0.925rem', color: '#111' }}>
              Official TalentHive Verified Credential
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleCopyLink}
              className="btn btn-secondary"
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
              title="Copy verification URL"
            >
              <Share2 size={13} />
              <span>Share</span>
            </button>
            <button
              onClick={handlePrint}
              className="btn btn-primary"
              style={{ fontSize: '0.8rem', padding: '6px 14px' }}
            >
              <Printer size={13} />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="icon-btn"
              style={{ width: '32px', height: '32px' }}
              title="Close"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Certificate Canvas Area */}
        <div
          ref={certificateRef}
          id="talenthive-certificate"
          style={{
            padding: '48px 56px',
            background: 'linear-gradient(145deg, #ffffff 0%, #fafbfc 100%)',
            position: 'relative',
            color: '#111',
            fontFamily: 'var(--font-sans)',
            textAlign: 'center',
          }}
        >
          {/* Ornate Inner Border */}
          <div style={{
            position: 'absolute',
            inset: '16px',
            border: '2px solid #111',
            borderRadius: '10px',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute',
            inset: '22px',
            border: '1px solid #d4af37',
            borderRadius: '8px',
            pointerEvents: 'none',
          }} />

          {/* Header Brand */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <img
                src="/logo.png"
                alt="TalentHive"
                style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover' }}
              />
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#111',
              }}>
                TalentHive Academy
              </span>
            </div>
            <div style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#888',
            }}>
              Global Verified Workforce & Skills Accreditation
            </div>
          </div>

          {/* Certificate Main Title */}
          <div style={{ margin: '18px 0' }}>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#b45309',
              background: '#fefce8',
              padding: '4px 14px',
              borderRadius: '9999px',
              border: '1px solid #fef08a',
              display: 'inline-block',
              marginBottom: '10px',
            }}>
              Certificate of Completion
            </span>
            <p style={{ fontSize: '0.9rem', color: '#555', fontStyle: 'italic', margin: 0 }}>
              This certifies with full distinction that
            </p>
          </div>

          {/* Recipient Name */}
          <div style={{ margin: '14px 0 18px' }}>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.1rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#111',
              margin: '0 0 6px 0',
              textDecoration: 'none',
            }}>
              {recipientName}
            </h1>
            <div style={{ width: '180px', height: '2px', background: '#111', margin: '0 auto' }} />
          </div>

          {/* Description Body */}
          <p style={{
            fontSize: '0.925rem',
            color: '#444',
            maxWidth: '560px',
            margin: '0 auto 16px',
            lineHeight: 1.6,
          }}>
            has demonstrated exceptional mastery, completed all curriculum modules, and fulfilled the practical industry assessment requirements for
          </p>

          {/* Program Title */}
          <div style={{
            background: '#fafafa',
            border: '1px solid #eee',
            borderRadius: '12px',
            padding: '14px 20px',
            maxWidth: '600px',
            margin: '0 auto 24px',
          }}>
            <div style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#111',
              letterSpacing: '-0.01em',
              marginBottom: '4px',
            }}>
              {programTitle}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '9999px',
                background: '#111',
                color: '#fff',
              }}>
                {programType}
              </span>
              <span style={{ fontSize: '0.78rem', color: '#666' }}>• Track: {field}</span>
            </div>
          </div>

          {/* Footer Details: Signatures, Seal & ID */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: '20px',
            borderTop: '1px solid #eee',
            marginTop: '20px',
            textAlign: 'left',
          }}>
            {/* Signature 1 */}
            <div style={{ width: '200px' }}>
              <div style={{
                fontFamily: 'cursive',
                fontSize: '1.15rem',
                color: '#1e293b',
                marginBottom: '4px',
              }}>
                Marcus Vance
              </div>
              <div style={{ width: '100%', height: '1px', background: '#ccc', marginBottom: '4px' }} />
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111' }}>Dr. Marcus Vance</div>
              <div style={{ fontSize: '0.7rem', color: '#777' }}>Dean of Engineering, TalentHive</div>
            </div>

            {/* Official Verification Seal */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                border: '2px dashed #d4af37',
                margin: '0 auto 6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fffdf5',
              }}>
                <ShieldCheck size={32} color="#b45309" />
              </div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#111', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Verified & Tamper-Proof
              </div>
            </div>

            {/* Signature 2 */}
            <div style={{ width: '200px', textAlign: 'right' }}>
              <div style={{
                fontFamily: 'cursive',
                fontSize: '1.15rem',
                color: '#1e293b',
                marginBottom: '4px',
              }}>
                Sarah Jenkins
              </div>
              <div style={{ width: '100%', height: '1px', background: '#ccc', marginBottom: '4px' }} />
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111' }}>Sarah Jenkins</div>
              <div style={{ fontSize: '0.7rem', color: '#777' }}>VP Learning & Ecosystem</div>
            </div>
          </div>

          {/* Verification Code Metadata */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '24px',
            paddingTop: '10px',
            fontSize: '0.72rem',
            color: '#888',
          }}>
            <div>
              <span>Credential ID: </span>
              <strong style={{ color: '#111', fontFamily: 'monospace' }}>{credentialId}</strong>
            </div>
            <div>
              <span>Issued On: </span>
              <strong style={{ color: '#111' }}>{issueDate}</strong>
            </div>
            <div>
              <span>Instructor: </span>
              <strong style={{ color: '#111' }}>{instructor}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;
