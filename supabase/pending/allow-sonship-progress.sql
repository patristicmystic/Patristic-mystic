-- Pending review: apply only after owner approval. Preserve all existing progress and RLS.
BEGIN;
ALTER TABLE public.study_progress DROP CONSTRAINT study_progress_lesson_id_check;
ALTER TABLE public.study_progress ADD CONSTRAINT study_progress_lesson_id_check CHECK (lesson_id IN ('image', 'adoption', 'glory', 'participation', 'ignatius', 'irenaeus', 'discernment', 'prayer', 'temple', 'veil', 'sonship:creation', 'sonship:temple', 'sonship:last-adam', 'sonship:adoption', 'sonship:union', 'sonship:participation', 'sonship:priesthood', 'sonship:glory'));
COMMIT;
