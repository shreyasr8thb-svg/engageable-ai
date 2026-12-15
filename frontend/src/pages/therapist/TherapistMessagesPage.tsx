import React from 'react';
import { MessagingWorkspace } from '../../components/MessagingWorkspace';
import { TherapistLayout } from '../../layouts/TherapistLayout';

export const TherapistMessagesPage: React.FC = () => (
  <TherapistLayout
    title="Parent–Therapist Messages"
    subtitle="Real-time private communication with connected parents."
  >
    <MessagingWorkspace />
  </TherapistLayout>
);
