import { MODULE_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/bugOptions';

/**
 * Client-side form validation aligned with the Express backend rules.
 */
export function validateBugForm(values) {
  const errors = {};

  const title = (values.title || '').trim();
  if (!title) {
    errors.title = 'Please enter a concise bug title.';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  } else if (title.length > 120) {
    errors.title = 'Title cannot exceed 120 characters.';
  }

  const description = (values.description || '').trim();
  if (!description) {
    errors.description = 'Please describe the issue and steps to reproduce.';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters long.';
  } else if (description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  if (!PRIORITY_OPTIONS.includes(values.priority)) {
    errors.priority = 'Please select a valid priority.';
  }

  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  if (values.module && !MODULE_OPTIONS.includes(values.module)) {
    errors.module = 'Please select a valid module.';
  }

  const reporter = (values.reporter || '').trim();
  if (reporter.length > 60) {
    errors.reporter = 'Reporter name cannot exceed 60 characters.';
  }

  return errors;
}
