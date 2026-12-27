export type SubmissionStartResult =
  | {
      ok: true;
      draftId: string;
      token: string;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

export type SubmissionCompleteResult =
  | {
      ok: true;
      reference: string;
    }
  | {
      ok: false;
      error: string;
    };
