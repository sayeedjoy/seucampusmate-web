import type { ResumeData } from '@/lib/resume/types';
import { TextAreaField, TextField } from './TextField';

export type OnField = (
  name: keyof ResumeData,
) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;

export function PersonalInfoSection({ data, onField }: { data: ResumeData; onField: OnField }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        id="resume-name"
        label="Full name"
        value={data.name}
        onChange={onField('name')}
        placeholder="Kazi Azmainur Rahman"
        autoComplete="name"
      />
      <TextField
        id="resume-title"
        label="Job title"
        value={data.title}
        onChange={onField('title')}
        placeholder="Full Stack Developer"
      />
      <TextField
        id="resume-email"
        label="Email"
        type="email"
        value={data.email}
        onChange={onField('email')}
        placeholder="yourmail@example.com"
        autoComplete="email"
      />
      <TextField
        id="resume-phone"
        label="Phone"
        type="tel"
        value={data.phone}
        onChange={onField('phone')}
        placeholder="+880 1XXXXXXXXX"
        autoComplete="tel"
      />
      <TextField
        id="resume-location"
        label="Location"
        value={data.location}
        onChange={onField('location')}
        placeholder="Dhaka, Bangladesh"
        className="sm:col-span-2"
      />
      <div className="sm:col-span-2">
        <TextAreaField
          id="resume-summary"
          label="Summary"
          value={data.summary}
          onChange={onField('summary')}
          placeholder="Write 2 to 4 lines about yourself"
        />
      </div>
    </div>
  );
}
