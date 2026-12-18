import type { Plugin } from '@opencode/plugin/tui';
import type { RGBA } from '@opentui/core';
import { createMemo, Show } from 'solid-js';

import { visibleTasks, type BackgroundTask } from '#src/tasks/background-tasks.ts';
import { runningLabel } from '#src/tasks/task-labels.ts';
import type { ExitedShells } from '#src/ui/exited-shells.ts';
import { openShellPanel } from '#src/ui/shell-panel.tsx';
import { DividedRows, SidebarCard } from '#src/ui/sidebar-card.tsx';
import { SubagentDetails } from '#src/ui/subagent-details.tsx';
import { TaskRow } from '#src/ui/task-row.tsx';
import { useClock } from '#src/ui/use-clock.ts';
import { useSessionTasks } from '#src/ui/use-session-tasks.ts';

interface TaskListProps {
  context: Plugin.Context;
  sessionID: string;
  exitedShells: ExitedShells;
}

/**
 * OpenCode themes gained text.faint in 2.5. Older hosts fall back to muted text
 */
const faintText = (theme: Plugin.Context['theme']): RGBA => {
  const text: { faint?: RGBA; muted: RGBA } = theme.text;
  return text.faint ?? text.muted;
};

export const TaskList = (props: TaskListProps) => {
  const { context } = props;
  const now = useClock();
  const session = useSessionTasks(context, () => props.sessionID, props.exitedShells);
  const tasks = createMemo(() => visibleTasks(session.tasks(), now()));
  const theme = context.theme;

  const openTask = (task: BackgroundTask) => {
    if (task.kind === 'subagent') {
      context.ui.router.navigate({ type: 'session', sessionID: task.id });
      return;
    }
    openShellPanel(context, task.id);
  };

  void context.data.location.agent.sync(session.location());
  void context.data.location.model.sync(session.location());

  return (
    <Show when={tasks().length > 0}>
      <box flexDirection="column">
        <box flexDirection="row">
          <text flexGrow={1} fg={theme.text.base}>
            <b>Background</b>
          </text>
          <text flexShrink={0} fg={theme.text.muted}>
            {runningLabel(tasks())}
          </text>
        </box>
        <box height={1} border={['top']} borderColor={faintText(theme)} />
        <SidebarCard context={context}>
          <DividedRows context={context} items={tasks()}>
            {(task) => (
              <TaskRow context={context} task={task()} now={now()} onOpen={() => openTask(task())}>
                <Show when={task().kind === 'subagent'}>
                  <SubagentDetails context={context} task={task()} location={session.location()} />
                </Show>
              </TaskRow>
            )}
          </DividedRows>
        </SidebarCard>
      </box>
    </Show>
  );
};
