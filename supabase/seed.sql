-- Spark founder CRM — sample / replay data (run after schema.sql).
--
-- Dates: uses America/Toronto calendar day so follow-ups match how you work in Canada
-- (avoids UTC vs local “wrong day” and bogus overdue rows).
-- Interaction *occurred_on* values are anchored as offsets from “today” in that zone
-- (e.g. meeting 7 days ago ≈ Fri Apr 10 when you seed the week of Fri Apr 17, 2026).
-- Edit the numeric offsets if you re-seed on a different calendar week and want the same story.
--
-- Clears prior contacts + interactions. Do not run on production data you care about.

SET TIME ZONE 'America/Toronto';

DELETE FROM public.interactions;
DELETE FROM public.contacts;

INSERT INTO public.contacts (
  full_name,
  organization,
  role_or_title,
  contact_type,
  email,
  relationship_strength,
  current_status,
  last_contact_date,
  next_follow_up_date,
  who_introduced_them,
  strategic_value,
  tags,
  notes,
  is_pinned,
  linkedin_or_website
)
VALUES
  (
    'John Hayden',
    'Nventure',
    'Mentor / investor',
    'mentor',
    NULL,
    'strong',
    'active_conversation',
    (CURRENT_DATE - 1),
    (CURRENT_DATE + 7),
    'Met through Nventure',
    'critical',
    ARRAY['nventure', 'mentor', 'websummit', 'soc2', 'product-map'],
    E'Strategic themes (John): job board integration is critical; privacy by design; cybersecurity awareness; SOC 2 later (plan ahead); wants a notional product map.' || E'\n\n' ||
    E'Next (you): prepare product map + job supply updates + research safety / assurance side of the business for when you roll it out.',
    true,
    NULL
  ),
  (
    'Melissa',
    'Venture13',
    'Program lead',
    'startup_program',
    NULL,
    'warm',
    'follow_up_needed',
    (CURRENT_DATE - 1),
    (CURRENT_DATE + 14),
    NULL,
    'high',
    ARRAY['venture13', 'summer', 'durham'],
    E'Next: wait for reply; then schedule meeting. John (Nventure) suggested summer time at Venture13 alongside Nventure — valuable for building and network.',
    false,
    NULL
  ),
  (
    'Connor & Marissa',
    'Brilliant Catalyst',
    'Program / ecosystem',
    'startup_program',
    NULL,
    'warm',
    'active_conversation',
    (CURRENT_DATE - 1),
    (CURRENT_DATE + 10),
    'Introduction via Melissa',
    'high',
    ARRAY['brilliant-catalyst', 'incubator', 'ontario-tech'],
    E'Met Wed ~12pm; strong interest in Spark and support for development / involvement. Follow incubator program this summer.',
    false,
    NULL
  );

-- Interactions (summary holds full email body where noted)
INSERT INTO public.interactions (contact_id, interaction_type, occurred_on, summary, next_step, outcome)
SELECT c.id, v.interaction_type::public.interaction_type, v.occurred_on::date, v.summary, v.next_step, v.outcome
FROM public.contacts c
JOIN (
  VALUES
    (
      'John Hayden',
      'meeting',
      CURRENT_DATE - 7,
      E'Met with John Hayden through Nventure. Discussed Spark, product direction, monetization, and expansion. John expressed strong interest and indicated willingness to stay in contact and continue working together.',
      'Prepare product map; job board / supply lane updates; plan privacy, security, SOC 2 roadmap (not immediate but anticipate).',
      'Strong interest; ongoing relationship.'
    ),
    (
      'John Hayden',
      'email',
      CURRENT_DATE - 1,
      E'This is great - what an exciting time. I wish I could take you with me to WebSummit next month (!)' || E'\n\n' ||
      E'I''m very interested in developments on the job board integration lane - sounds good (and on all fronts).' || E'\n\n' ||
      E'A side note, something not so sexy to think about is privacy by design, cybersecurity, SOC II compliance etc. A lot of early-stage SaaS start-ups table this for down the road but it might make sense to at least plan ahead for it and anticipate when you could roll out the assurance side of the business. Also, while your first launch is feature-rich and ready (at least the MVP) I''d be interested in seeing a notional product map.' || E'\n\n' ||
      E'We''ll talk more at our next strategy call.' || E'\n\n' ||
      E'Keep going!' || E'\n\n' ||
      E'~J',
      NULL,
      NULL
    ),
    (
      'Melissa',
      'email',
      CURRENT_DATE - 4,
      E'Hi Melissa,' || E'\n\n' ||
      E'I wanted to follow up as discussed after connecting with Nventure on Friday. I had the opportunity to speak with John Hayden, and it was a great conversation. We spoke about Spark, its direction, and the interest from Nventure, and he mentioned he would like to continue working with me and stay in full contact moving forward.' || E'\n\n' ||
      E'He also suggested that spending time at Venture13 over the summer could be a really valuable opportunity, alongside a similar offer from Nventure, both to continue building and to learn from and connect with others in the space.' || E'\n\n' ||
      E'I would love to connect again to get your perspective and advice, and to discuss this in more detail. I''m happy to meet either in person or on a call, especially to go over my conversation with John and how I can best position things moving forward.' || E'\n\n' ||
      E'My schedule is very flexible now that my exams have finished, so I would be happy to work around whatever time is most convenient for you.' || E'\n\n' ||
      E'Thanks again, and I look forward to hearing from you.' || E'\n\n' ||
      E'Best regards,' || E'\n' ||
      E'Alec Denby',
      'Wait for reply; schedule meeting when she responds.',
      NULL
    ),
    (
      'Melissa',
      'follow_up',
      CURRENT_DATE - 1,
      E'Hi Melissa,' || E'\n\n' ||
      E'I just wanted to follow up and share a quick update since we last spoke. I also tried sending an email on Monday, so I''m not sure if that came through.' || E'\n\n' ||
      E'After our conversation, I connected with John Hayden at Nventure (as we discussed), and it was a great discussion. We went through Spark in more detail, and he expressed interest in continuing to work together and staying in close contact as I move forward. I''d be happy to walk you through that conversation in more detail when we connect.' || E'\n\n' ||
      E'Since then, I''ve made solid progress on my end. Spark is now incorporated, and I''ve continued refining the core product, especially the overall experience and AI resume system. I''ve also set up the business infrastructure around it, including the domain, email, and full google workspace, and I''m ensuring I''m prepared for however we see best to proceed.' || E'\n\n' ||
      E'I also had the opportunity to meet with Brilliant Catalyst (Connor and Marissa), and they showed strong interest in Spark and offered support moving forward, which has been a great addition as I continue building this out.' || E'\n\n' ||
      E'John also mentioned that spending time at Venture13 over the summer could be really valuable, both for building and for being around others in the space, which I''d definitely be interested in exploring further as you mentioned as well.' || E'\n\n' ||
      E'I''d really value your perspective on how you think I should approach this next stage, especially around positioning, connections, and making the most of the opportunities at Venture13.' || E'\n\n' ||
      E'My schedule is very flexible now that exams are finished, so I''d be happy to work around whatever time works best for you if you''re open to connecting again.' || E'\n\n' ||
      E'Thanks again, I really appreciate your time and support.' || E'\n\n' ||
      E'Best,' || E'\n' ||
      E'Alec',
      'Wait for reply; schedule meeting.',
      NULL
    ),
    (
      'Connor & Marissa',
      'meeting',
      CURRENT_DATE - 2,
      E'Met with Connor Loughlean and Marissa Dunk (~12pm). Presented Spark. Received strong interest and support for future development and involvement.',
      'Continue incubator / summer program discussions.',
      'Strong interest; support offered.'
    ),
    (
      'Connor & Marissa',
      'email',
      CURRENT_DATE - 1,
      E'Hi Alec,' || E'\n' ||
      E'Thanks for this note. It was a pleasure getting to meet you and I''m glad that Melissa made the introduction! Looking forward to further discussions with you regarding Spark and any other ventures you decide to pursue. And hope to see you in the incubator program this summer!',
      NULL,
      'Positive; incubator path.'
    )
) AS v(full_name, interaction_type, occurred_on, summary, next_step, outcome)
  ON c.full_name = v.full_name;

-- Optional: business milestones on company profile (requires schema_extensions_ops.sql).
DO $$
BEGIN
  IF to_regclass('public.company_profile') IS NOT NULL THEN
    UPDATE public.company_profile
    SET
      legal_name = 'Spark Jobs Platforms Inc.',
      brand_name = 'Spark',
      jurisdiction = 'Canada',
      company_breakdown = E'# Milestones & ops snapshot (seed)' || E'\n\n' ||
        E'## Incorporation' || E'\n' ||
        E'Spark Jobs Platforms Inc. incorporated (completed before late-April follow-up emails).' || E'\n\n' ||
        E'## Infrastructure (done)' || E'\n' ||
        E'- Domain: sparkjobs.ca' || E'\n' ||
        E'- Email + Google Workspace' || E'\n\n' ||
        E'## Product (current)' || E'\n' ||
        E'- Core product; swipe job feed; job detail + apply' || E'\n' ||
        E'- AI resume; AI chat; saved jobs; filters; subscription' || E'\n\n' ||
        E'## Product (remaining)' || E'\n' ||
        E'- Final integration sweep; bug fixes; performance' || E'\n\n' ||
        E'## Banking' || E'\n' ||
        E'RBC: initial appointment cancelled; rescheduled for April 22 — open business account + line of credit application.'
    WHERE id = 1;
  END IF;
END $$;
