'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { regradeService } from '@/lib/services/regradeService';

export const RegradeModal = ({
  isOpen,
  onClose,
  submissionId,
  studentId,
  problemTitle,
  onSubmitted,
}) => {
  const [subject, setSubject] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError('Please provide a subject for the regrade request.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 10) {
      setError('Please provide detailed reasoning (at least 10 characters).');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await regradeService.createRegradeRequest({
        submissionId,
        studentId,
        problemTitle,
        subject: subject.trim(),
        comment: comment.trim(),
      });
      setSuccess(true);
      if (onSubmitted) onSubmitted(result);
    } catch (err) {
      setError(err?.message || 'Failed to submit regrade request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubject('');
    setComment('');
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Request Submission Regrade"
      description={`Submit a formal re-evaluation request for "${problemTitle}".`}
      maxWidth="md"
    >
      {success ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-[28px]">check</span>
          </div>
          <h4 className="font-display font-semibold text-base text-text-main mb-1">
            Regrade Request Submitted
          </h4>
          <p className="text-xs text-text-muted max-w-sm mb-6">
            Your request has been filed locally and assigned status <strong>OPEN</strong>. The course
            staff will review your comments. Note: Your single allowed regrade request (threshold: 1) has now been used.
          </p>
          <Button variant="primary" size="md" onClick={handleClose}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Threshold Policy Banner */}
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
            <span className="material-symbols-outlined text-amber-600 text-[18px] shrink-0 mt-0.5">
              info
            </span>
            <div>
              <span className="font-bold">Regrade Limit (Threshold: 1 request):</span> You are allowed a maximum of <strong>1</strong> regrade request for this submission. Once submitted, you cannot file another request.
            </div>
          </div>

          <Input
            label="Subject"
            placeholder="e.g. Edge case handling deduction query"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="regrade-comment" className="font-medium text-xs text-on-surface">
              Reasoning / Explanation
            </label>
            <textarea
              id="regrade-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Detail specifically which test case or rubric criteria you believe warrants re-grading..."
              className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-xs"
              required
            />
          </div>

          {error && <p className="text-xs text-error font-medium">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-surface-variant/40">
            <Button variant="ghost" size="md" type="button" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit" isLoading={isSubmitting}>
              Submit Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
