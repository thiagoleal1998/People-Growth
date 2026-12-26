// Shared by the "Nova ata" form (actions.ts) — every activity typed into a
// new ata also becomes a real card in the Tarefas Kanban, assigned to the
// same people with the same deadline, so "quem faz o quê até quando" lives
// in one place instead of being re-typed into Tarefas by hand afterward.

export type NewAtaActivity = {
  title: string;
  descricao: string;
  prazo: string | null; // ISO date (YYYY-MM-DD) or null
  responsavelIds: string[]; // user_profiles.id
};

export async function createTasksForAtaActivities(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: any,
  activities: NewAtaActivity[],
  createdBy: string
): Promise<void> {
  if (activities.length === 0) return;

  const { data: columnRows } = await client.from("task_columns").select("id").eq("label", "A fazer").limit(1);
  const columnId = columnRows?.[0]?.id;
  if (!columnId) return; // "A fazer" column renamed/removed — skip sync rather than fail the ata save.

  const { data: existing } = await client.from("tasks").select("order").eq("column_id", columnId).order("order", { ascending: false }).limit(1);
  let order = ((existing?.[0]?.order as number | undefined) ?? -1) + 1;

  for (const activity of activities) {
    const { data: created, error } = await client
      .from("tasks")
      .insert({
        column_id: columnId,
        title: activity.title,
        description: activity.descricao || null,
        due_date: activity.prazo,
        created_by: createdBy,
        order: order++,
      })
      .select("id")
      .single();
    if (error || !created) continue;

    const assigneeIds = activity.responsavelIds.length > 0 ? activity.responsavelIds : [createdBy];
    await client.from("task_assignees").insert(assigneeIds.map((userProfileId) => ({ task_id: created.id, user_profile_id: userProfileId })));
  }
}
