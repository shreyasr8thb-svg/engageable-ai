import React from 'react';
import { MessagingWorkspace } from '../../components/MessagingWorkspace';
import { ParentLayout } from '../../layouts/ParentLayout';

export const ParentMessagesPage: React.FC = () => (
  <ParentLayout
    title="Messages with Therapist"
    subtitle="Real-time private conversation supporting text, photos, short videos & voice notes."
  >
    <MessagingWorkspace />
  </ParentLayout>
);
