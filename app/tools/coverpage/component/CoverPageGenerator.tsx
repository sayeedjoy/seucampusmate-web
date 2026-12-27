'use client';

import { type ComponentType, type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  ConfirmButton,
  DocumentEditor,
  Paper,
  paperShadow,
} from '@/components/tools/document-editor';
import { control, Field, focus, panelTitle, ToolPage } from '@/components/tools/kit';
import { Input } from '@/components/ui/input';
import { useFeatureGate } from '@/hooks/use-premium';
import { cn } from '@/lib/utils';
import {
  ClassicTemplate,
  type CoverPageData,
  ModernTemplate,
  templates,
  type TemplateType,
} from '../templates';
import { generateClassicPDF, generateModernPDF } from './cover-pdf';

const defaultData: CoverPageData = {
  taskTitle: '',
  facultyInitial: '',
  facultyName: '',
  courseCode: '',
  courseTitle: '',
  program: '',
  department: '',
  semester: '',
  submissionDate: '',
  studentName: '',
  studentCode: '',
};

const sampleData: CoverPageData = {
  taskTitle: 'Assignment title',
  facultyInitial: 'RIC',
  facultyName: 'Faculty name',
  courseCode: 'CSE384.2',
  courseTitle: 'Database Design Lab',
  program: 'B.Sc. in CSE',
  department: 'CSE',
  semester: 'Summer 2025',
  submissionDate: '02 September 2025',
  studentName: 'Student name',
  studentCode: '2023100000000',
};

const VIEWS: Record<TemplateType, ComponentType<{ data: CoverPageData }>> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
};
const MAKERS = { classic: generateClassicPDF, modern: generateModernPDF };

const STORAGE_KEY = 'coverpage-user-data';
const CODE_LENGTH = 13;

export default function CoverPageGenerator() {
  const [data, setData] = useState<CoverPageData>(defaultData);
  const [template, setTemplate] = useState<TemplateType>('classic');
  const [exporting, setExporting] = useState(false);
  const gate = useFeatureGate('coverpagePdf');

  useEffect(() => {
    const load = () => {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (!cached) return;
        const saved = JSON.parse(cached);
        setData((prev) => ({
          ...prev,
          studentName: saved.studentName || '',
          studentCode: saved.studentCode || '',
          department: saved.department || '',
          program: saved.program || '',
        }));
      } catch (error) {
        console.error('Error loading cached user data:', error);
      }
    };
    load();
  }, []);

  const { studentName, studentCode, department, program } = data;
  const hasDetails = Boolean(studentName || studentCode || department || program);

  useEffect(() => {
    if (!(studentName || studentCode || department || program)) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ studentName, studentCode, department, program }),
      );
    } catch (error) {
      console.error('Error saving user data to cache:', error);
    }
  }, [studentName, studentCode, department, program]);

  const set = (field: keyof CoverPageData, value: string) =>
    setData((prev) => ({ ...prev, [field]: value }));

  const clearDetails = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setData((prev) => ({
        ...prev,
        studentName: '',
        studentCode: '',
        department: '',
        program: '',
      }));
    } catch (error) {
      console.error('Error clearing cached data:', error);
    }
  };

  const generatePDF = async () => {
    if (!gate.requireAccess()) return;
    setExporting(true);
    try {
      const pdf = await MAKERS[template](data);
      const bytes = await pdf.save();
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = `cover-page-${template}-${data.taskTitle.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating PDF:', error);
      const unsupported = error instanceof Error && error.message.includes('cannot encode');
      toast.error("Couldn't make the PDF.", {
        description: unsupported
          ? 'It can only print English letters and common symbols. Remove any Bangla text or emoji and try again.'
          : 'Check your connection and try again.',
      });
    } finally {
      setExporting(false);
    }
  };

  const text = (
    field: keyof CoverPageData,
    label: string,
    placeholder: string,
    autoComplete = 'off',
  ) => (
    <Field label={label} htmlFor={`cover-${field}`}>
      <Input
        id={`cover-${field}`}
        value={data[field]}
        onChange={(e) => set(field, e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={control}
      />
    </Field>
  );

  const Template = VIEWS[template];

  return (
    <ToolPage
      title="Cover page generator"
      text="Fill in your assignment details, pick a template and download the cover page as a PDF."
    >
      <DocumentEditor
        exportLabel="Download PDF"
        noun="download"
        onExport={generatePDF}
        exporting={exporting}
        gate={gate}
        form={
          <div className="divide-y divide-border">
            <Section title="Template">
              <TemplatePicker value={template} onChange={setTemplate} />
            </Section>

            <Section title="Assignment">
              {text('taskTitle', 'Assignment title', 'e.g. Lab Report 3')}
              <Pair>
                {text('semester', 'Semester', 'e.g. Summer 2025')}
                {text('submissionDate', 'Submission date', 'e.g. 02 September 2025')}
              </Pair>
            </Section>

            <Section title="Course">
              <Pair>
                {text('courseCode', 'Course code and section', 'e.g. CSE384.2')}
                {text('courseTitle', 'Course title', 'e.g. Database Design Lab')}
              </Pair>
              <Pair>
                {text('facultyInitial', 'Faculty initial', 'e.g. RIC')}
                {text('facultyName', 'Faculty name', 'e.g. Rashik Iram Chowdhury')}
              </Pair>
            </Section>

            <Section
              title="You"
              text="Kept in this browser for your next cover page."
              action={
                <ConfirmButton
                  title="Clear your saved details?"
                  text="Your name, student code, program and department will be removed from this page and from this browser."
                  confirm="Clear details"
                  onConfirm={clearDetails}
                  disabled={!hasDetails}
                  className="-mr-5 -mt-2"
                >
                  Clear saved data
                </ConfirmButton>
              }
            >
              {text('studentName', 'Your name', 'e.g. Abed Ali', 'name')}
              <Field
                label="Student code"
                htmlFor="cover-studentCode"
                hint={`${studentCode.length} of ${CODE_LENGTH} digits`}
              >
                <Input
                  id="cover-studentCode"
                  inputMode="numeric"
                  value={studentCode}
                  onChange={(e) =>
                    set('studentCode', e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
                  }
                  placeholder="0000000000000"
                  autoComplete="off"
                  aria-describedby="cover-studentCode-note"
                  className={cn(control, 'tabular-nums tracking-[0.08em]')}
                />
              </Field>
              {text('program', 'Program', 'e.g. B.Sc. in CSE')}
              {text('department', 'Department', 'e.g. Computer Science and Engineering')}
            </Section>
          </div>
        }
        preview={
          <Paper className={paperShadow}>
            <CoverSheet label="Cover page preview">
              <Template data={data} />
            </CoverSheet>
          </Paper>
        }
      />
    </ToolPage>
  );
}

function Section({
  title,
  text,
  action,
  children,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="py-8 first:pt-0 last:pb-0">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className={panelTitle}>{title}</h2>
          {text && <p className="mt-1 text-sm text-pretty text-muted-foreground">{text}</p>}
        </div>
        {action}
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function Pair({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

/** The templates inherit text colour and hairlines, so the sheet pins them to their light values. */
function CoverSheet({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      className="min-h-[792px] w-[560px] bg-white p-10 text-black [--border:#e0e6e3] sm:min-h-[1123px] sm:w-[794px] sm:p-16"
    >
      {children}
    </div>
  );
}

function TemplatePicker({
  value,
  onChange,
}: {
  value: TemplateType;
  onChange: (value: TemplateType) => void;
}) {
  return (
    <div role="group" aria-label="Template" className="flex gap-4">
      {templates.map(({ id, name }) => {
        const Template = VIEWS[id];
        const selected = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(id)}
            className={cn('group w-28 cursor-pointer rounded-xl text-sm font-medium', focus)}
          >
            <span
              aria-hidden="true"
              className={cn(
                'block aspect-[210/297] overflow-hidden rounded-xl bg-white ring-1 ring-border transition-shadow duration-150 group-hover:ring-muted-foreground',
                selected && 'ring-2 ring-primary group-hover:ring-primary',
              )}
            >
              <Paper>
                <CoverSheet>
                  <Template data={sampleData} />
                </CoverSheet>
              </Paper>
            </span>
            <span
              className={cn('mt-2 block', selected ? 'text-foreground' : 'text-muted-foreground')}
            >
              {name.replace(' Template', '')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
