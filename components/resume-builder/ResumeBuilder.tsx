'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ConfirmButton,
  DocumentEditor,
  Paper,
  paperShadow,
} from '@/components/tools/document-editor';
import { ToolPage } from '@/components/tools/kit';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useResumeData } from '@/hooks/resume/useResumeData';
import { useResumePdf } from '@/hooks/resume/useResumePdf';
import { useFeatureGate } from '@/hooks/use-premium';
import { A4_W_PX_AT_96 } from '@/lib/resume/constants';
import { cn } from '@/lib/utils';
import type { ArrayKeys, Id, ItemOf, ResumeData } from '@/lib/resume/types';
import { hasAnyContent } from '@/lib/resume/utils';
import { BulletsSection } from './BulletsSection';
import { EducationSection } from './EducationSection';
import { ExperienceSection } from './ExperienceSection';
import { PersonalInfoSection } from './PersonalInfoSection';
import { ProjectsSection } from './ProjectsSection';
import { ResumeSheet } from './ResumeSheet';
import { SkillsSection } from './SkillsSection';
import { SocialLinksSection } from './SocialLinksSection';

type ListKey = ArrayKeys<ResumeData>;

const BLANK: { [K in ListKey]: Omit<ItemOf<ResumeData[K]>, 'id'> } = {
  links: { platform: '', url: '' },
  achievements: { text: '' },
  education: { institute: '', degree: '', year: '' },
  projects: { name: '', description: '', link: '', tools: '' },
  experience: { org: '', role: '', duration: '', details: '' },
  certifications: { text: '' },
};

/** Height of one exported page in CSS pixels, as `useResumePdf` cuts it. */
const PAGE_H = 1122.5;

export default function ResumeBuilder() {
  const { data, setData, onField, updateArrayItem, removeArrayItem, addArrayItem, resetAll, uid } =
    useResumeData();
  const printRoot = useRef<HTMLDivElement>(null);
  const { downloadPDF, isGenerating } = useResumePdf(printRoot, data);
  const gate = useFeatureGate('resumePdf');
  const pages = usePageCount(printRoot);

  const list = <K extends ListKey>(section: K, noun: string) => ({
    items: data[section],
    onAdd: () => addArrayItem(section, { id: uid(), ...BLANK[section] } as ItemOf<ResumeData[K]>),
    onUpdate: (id: Id, patch: Partial<ItemOf<ResumeData[K]>>) =>
      updateArrayItem(section, id, patch),
    onRemove: (id: Id) => {
      const items = data[section] as Array<ItemOf<ResumeData[K]>>;
      const index = items.findIndex((item) => item.id === id);
      const item = items[index];
      removeArrayItem(section, id);
      if (!Object.entries(item).some(([key, value]) => key !== 'id' && value.trim())) return;
      toast(`${noun} removed`, {
        action: {
          label: 'Undo',
          onClick: () =>
            setData((prev) => {
              const next = [...prev[section]] as typeof items;
              next.splice(index, 0, item);
              return { ...prev, [section]: next };
            }),
        },
      });
    },
  });

  const sections: Array<{ value: string; title: string; count?: number; body: ReactNode }> = [
    {
      value: 'personal',
      title: 'Personal info',
      body: <PersonalInfoSection data={data} onField={onField} />,
    },
    {
      value: 'links',
      title: 'Links',
      count: data.links.length,
      body: <SocialLinksSection {...list('links', 'Link')} />,
    },
    {
      value: 'skills',
      title: 'Skills and languages',
      body: <SkillsSection data={data} onField={onField} />,
    },
    {
      value: 'achievements',
      title: 'Achievements',
      count: data.achievements.length,
      body: (
        <BulletsSection
          {...list('achievements', 'Achievement')}
          noun="Achievement"
          empty="Add something you are proud of, with a number if you have one."
          placeholder="Organized 12 workshops for 300+ students"
        />
      ),
    },
    {
      value: 'education',
      title: 'Education',
      count: data.education.length,
      body: <EducationSection {...list('education', 'Education')} />,
    },
    {
      value: 'projects',
      title: 'Projects and activities',
      count: data.projects.length,
      body: <ProjectsSection {...list('projects', 'Project')} />,
    },
    {
      value: 'experience',
      title: 'Experience',
      count: data.experience.length,
      body: <ExperienceSection {...list('experience', 'Experience')} />,
    },
    {
      value: 'certifications',
      title: 'Certifications',
      count: data.certifications.length,
      body: (
        <BulletsSection
          {...list('certifications', 'Certification')}
          noun="Certification"
          empty="Add a course, contest, training or workshop."
          placeholder="ICPC Dhaka Regional 2025"
        />
      ),
    },
  ];

  return (
    <ToolPage
      title="Resume builder"
      text="Fill in the sections you need, watch the page build as you type, then save it as a PDF."
    >
      <DocumentEditor
        exportLabel="Save PDF"
        noun="export"
        onExport={() => gate.requireAccess() && downloadPDF()}
        exporting={isGenerating}
        gate={gate}
        form={
          <>
            <Accordion
              type="multiple"
              defaultValue={['personal']}
              className="motion-reduce:**:data-[slot=accordion-content]:animate-none"
            >
              {sections.map(({ value, title, count, body }, i) => (
                <AccordionItem key={value} value={value} className="border-b border-border">
                  <AccordionTrigger
                    className={cn(
                      'cursor-pointer items-center justify-start gap-2.5 border-x-0 py-4 text-xl font-medium tracking-[-0.03em] transition-colors hover:text-primary hover:no-underline',
                      i === 0 && 'pt-0',
                    )}
                  >
                    {title}
                    {Boolean(count) && (
                      <span className="text-[15px] font-normal tabular-nums tracking-normal text-muted-foreground">
                        {count}
                      </span>
                    )}
                  </AccordionTrigger>
                  {/* Wider than the column, so focus rings and the remove buttons are not cut off. */}
                  <AccordionContent style={{ marginInline: -12 }} className="px-3 pb-8 pt-1">
                    {body}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-sm text-pretty text-muted-foreground">
                Saved in this browser as you type.
              </p>
              <ConfirmButton
                title="Reset your resume?"
                text="This clears every section on this page and in this browser. You can't undo it."
                confirm="Reset"
                onConfirm={resetAll}
                disabled={!hasAnyContent(data)}
                className="-mr-5"
              >
                Reset
              </ConfirmButton>
            </div>
          </>
        }
        preview={
          <div role="img" aria-label={`Resume preview, ${pages} ${pages === 1 ? 'page' : 'pages'}`}>
            {Array.from({ length: pages }, (_, i) => (
              <div key={i} className="mt-6 first:mt-0">
                <Paper className={paperShadow}>
                  <div
                    className="overflow-hidden"
                    style={{ width: A4_W_PX_AT_96, height: PAGE_H }}
                  >
                    <div style={{ transform: `translateY(${-i * PAGE_H}px)` }}>
                      <ResumeSheet data={data} rootId={`resume-preview-${i}`} />
                    </div>
                  </div>
                </Paper>
                {pages > 1 && (
                  <p className="mt-3 text-center text-sm tabular-nums text-muted-foreground">
                    Page {i + 1} of {pages}
                  </p>
                )}
              </div>
            ))}
          </div>
        }
      />

      {/* What the PDF is made from. Off screen, full size, never scaled. */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-2400px',
          top: '0px',
          width: `${A4_W_PX_AT_96}px`,
          background: '#fff',
          zIndex: -1,
        }}
      >
        <div ref={printRoot}>
          <ResumeSheet data={data} rootId="resume-print-root" />
        </div>
      </div>
    </ToolPage>
  );
}

function usePageCount(sheet: React.RefObject<HTMLDivElement | null>) {
  const [pages, setPages] = useState(1);
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    // The export drops a last slice shorter than 4px.
    const observer = new ResizeObserver(() =>
      setPages(Math.max(1, Math.ceil((el.offsetHeight - 4) / PAGE_H))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [sheet]);
  return pages;
}
