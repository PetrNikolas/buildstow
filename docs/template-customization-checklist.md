# Template Customization Checklist

Complete this before treating a repository created from the template as production-ready.

- [ ] Replace the generic project overview in `README.md` and `AGENTS.md`.
- [ ] Complete system scope, data classification, trust boundaries, and owners in `SECURITY.md`.
- [ ] Add a license or explicitly keep the repository private/unlicensed.
- [ ] Confirm `.github/CODEOWNERS` ownership.
- [ ] Add `package.json`, `package-lock.json`, and required scripts when this is a Node project.
- [ ] Update `.nvmrc` to the chosen supported Node LTS patch and schedule updates.
- [ ] Define module boundaries in `docs/architecture/README.md` or project-specific architecture docs.
- [ ] Configure the GitHub `main` ruleset and Actions permissions.
- [ ] Select and document the execution lanes used by the project: verified Linear or local Cursor work, explicit Manus pickup, or explicit Codex work;
      keep one accountable implementation lane.
- [ ] Permit Codex implementation only for tasks explicitly assigned by Nikolas.
- [ ] Keep every material implementer separate from the final independent reviewer and record review-fix ownership.
- [ ] Do not require `risk:*` labels or separate approval comments.
- [ ] Verify Linear project/repository/branch/environment, Ready, human assignee, empty Delegate and complete Task Contract.
- [ ] Require explicit human pickup; prohibit execution-trigger labels, automated delegation and duplicated GitHub issue queues.
- [ ] Remove or replace the template-specific Linear binding for a derived repository; never publish internal links.
- [ ] Do not restore the retired dispatch bridge.

- [ ] Configure environments, secrets, and deployment approvals.
- [ ] Configure SonarQube Cloud only after source/test paths and quality baseline are known.
- [ ] Select one default semantic PR reviewer and configure cost/noise controls.
- [ ] Keep CodeQL excluded unless the repository adopts it through a separate architecture/security decision that also
      updates the template validator and AppSec ownership model.
- [ ] Add nested `AGENTS.md`/`SECURITY.md` only where component differences justify them.
- [ ] Test backup restoration before production data becomes important.
- [ ] Run `node --test scripts/*.node-test.mjs`.
- [ ] Run `bash scripts/validate-template.sh` and all required CI checks.
- [ ] Verify Nikolas remains the only merge/deployment decision-maker.
