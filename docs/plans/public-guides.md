# Public guides plan

As of 27 December 2026. This is the owner plan for row EE-22c of the
[estate evolution plan](https://github.com/bayleafwalker/agentops/blob/main/docs/plans/agentops/2026-10-17-estate-evolution-plan.md):
the site matches its source, project status comes from evidence, and a reader
has one clear way in.

## Where it stands

- Main deploys to the site after CI. Project pages fail the build when
  `lastVerified` is more than 90 days old.
- The Box and GitOps cluster pages were checked again on 25 December. Both
  checks cover the repository only, not a running system.
- `/explore/` and `atlas.json` are the entry path. No separate "Operator's
  Atlas" exists.
- No reader has been observed using the entry path.
- The mail policy belongs to `mta-sts.kotona.app`. Its policy address answered
  on 25 December; its content and DNS were not checked.
- The Homelab Analytics guide was checked on 27 December against public HLA
  commit `3a463796`. It now describes closed-month battery assessments. The
  evidence for household savings remains open.

## Next step

Ask one person who does not know the projects to find a guide from the homepage,
and record where they got lost.
