import { Component, input } from '@angular/core';
import { LucideCloudAlert, LucideLoader, LucideSparkles, LucideThumbsUp, LucideThumbsDown, LucideCircleCheckBig } from '@lucide/angular';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { FinalView, InterruptView } from '../../../core/types/types';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmAlertImports } from '@spartan-ng/helm/alert';

@Component({
  selector: 'app-run-logs',
  imports: [HlmCardImports, HlmButtonImports, HlmAlertImports, LucideSparkles, LucideLoader, LucideCloudAlert, LucideThumbsUp, LucideThumbsDown, LucideCircleCheckBig],
  templateUrl: './run-logs.html',
  styleUrl: './run-logs.css',
})
export class RunLogs {
  interrupt = input<InterruptView | null>(null);
  final = input<FinalView | null>(null);
  threadId = input<string | null>(null);
  loading = input<Boolean>(false);

  onApprove = input<(threadId: string) => void>();
  onReject = input<(threadId: string) => void>();

  onApproveBtn() {
    const approveFn = this.onApprove();
    if (this.threadId() && approveFn) {
      approveFn(this.threadId() as string);
    }
  }

  onRejectBtn() {
    const rejectFn = this.onReject();
    if (this.threadId() && rejectFn) {
      rejectFn(this.threadId() as string);
    }
  }
}
