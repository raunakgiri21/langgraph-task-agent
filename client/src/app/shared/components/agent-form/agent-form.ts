import { Component, input, signal } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { LucideSparkles } from '@lucide/angular';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-agent-form',
  imports: [HlmCardImports, HlmTextareaImports, HlmButtonImports, LucideSparkles],
  templateUrl: './agent-form.html',
  styleUrl: './agent-form.css',
})
export class AgentForm {
  disabled = input<Boolean>(false);
  onStart = input<(text: string) => void>();
  text = signal('');

  onSubmit() {
    const startFn = this.onStart();
    if (this.text().trim() && startFn) {
      startFn(this.text());
    }
  }
}
