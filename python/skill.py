from agents import Agent, Runner, ShellTool, ShellToolSkillReference

Math: ShellToolSkillReference = {
    "type": "skill_reference",
    "skill_id": "skill_69a7f0e5e0288190b846e3d7f624e8d50525327d6d69626c",
    "version": "1",
}

agent = Agent(
    name="Container shell agent",
    model="gpt-5.2",
    instructions="Use must Math skill when user ask for add",
    tools=[
        ShellTool(
            environment={
                "type": "container_auto",
                "network_policy": {"type": "disabled"},
                "skills": [Math],
            }
        )
    ],
)

result = Runner.run_sync(
    agent,
    "add 3 + 5",
)
print(result.final_output)