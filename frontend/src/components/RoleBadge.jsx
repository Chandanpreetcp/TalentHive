import React from 'react';
import { UserCheck, Briefcase, ShieldCheck } from 'lucide-react';

export const RoleBadge = ({ role }) => {
  if (role === 'CANDIDATE') {
    return (
      <span className="badge badge-candidate">
        <UserCheck size={12} /> Candidate
      </span>
    );
  }
  if (role === 'EMPLOYER') {
    return (
      <span className="badge badge-employer">
        <Briefcase size={12} /> Employer
      </span>
    );
  }
  if (role === 'ADMIN') {
    return (
      <span className="badge badge-admin">
        <ShieldCheck size={12} /> Admin
      </span>
    );
  }
  return <span className="badge badge-candidate">{role || 'GUEST'}</span>;
};
