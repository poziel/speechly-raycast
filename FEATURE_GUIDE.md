# Speechly Feature Guide

This guide explains all the features and capabilities of the Speechly extension.

## Commands

### 1. Quick Record ⚡

**Purpose**: Instant recording with zero navigation

**How it works**:
- Opens directly to recording interface
- Uses your default prompt automatically
- No menu selection required
- Perfect for frequent, rapid transcriptions

**Use case**:
- Quick notes while on the go
- Capturing ideas immediately
- Frequent transcriptions with consistent formatting

**Default Prompt**:
- By default, uses the built-in "Default" prompt
- You can change your default prompt from the "Record with Prompt" command
- Any prompt (built-in or custom) can be set as default

---

### 2. Record with Prompt 📋

**Purpose**: Select a specific prompt before recording

**Features**:
- Browse all available prompts organized by category
- Choose from 7 built-in prompts or your custom prompts
- Create, edit, and delete custom prompts
- Set any prompt as your default for Quick Record

**Prompt Organization**:
- **Built-in Prompts**: System-provided, cannot be edited/deleted
  - Marked with blue "Built-in" tag
  - Star icon (⭐) indicates special system prompts
- **Custom Prompts**: Your own prompts, fully customizable
  - Marked with purple "Custom" tag
  - Document icon (📄) for easy identification
- **Default Prompt**: Shows green "Default" tag
  - This is what Quick Record uses

**Actions Available**:
- `Enter` - Record with selected prompt
- `Cmd+D` - Set as default prompt
- `Cmd+E` - Edit prompt (custom only)
- `Cmd+Delete` - Delete prompt (custom only)

---

### 3. Transcription History 📚

**Purpose**: View and manage past transcriptions

**Features**:
- View all past transcriptions (last 100 entries)
- See original and refined text
- Check which prompt was used
- Copy transcriptions to clipboard
- Delete individual entries or clear all history

---

## Built-in Prompts

### General Category

#### Default ⭐
- **Purpose**: Basic clarification and cleanup
- **What it does**: Fixes transcription errors, adds punctuation, improves readability
- **Best for**: General note-taking, casual transcriptions

### Communication Category

#### Professional Email 📧
- **Purpose**: Business email formatting
- **What it does**: Adds greeting, structures paragraphs, includes closing, ensures professional tone
- **Best for**: Dictating emails, business correspondence

#### Social Media Post 📱
- **Purpose**: Engaging social content
- **What it does**: Makes text concise, adds hashtags, friendly tone, appropriate length
- **Best for**: Quick social media updates, tweets, posts

### Development Category

#### Code Documentation 💻
- **Purpose**: Technical code comments
- **What it does**: Formats as comments/docstrings, adds parameter descriptions, usage examples
- **Best for**: Documenting code while programming

#### Technical Documentation 📖
- **Purpose**: Structured technical writing
- **What it does**: Creates headings, numbered lists, code blocks, clear procedures
- **Best for**: API docs, user guides, technical tutorials

### Productivity Category

#### Meeting Notes 📝
- **Purpose**: Professional meeting records
- **What it does**: Structures notes with bullet points, action items, decisions, next steps
- **Best for**: Recording meeting discussions, capturing action items

#### Task List ✅
- **Purpose**: Actionable to-do lists
- **What it does**: Formats as checkboxes, organizes by priority, uses action verbs
- **Best for**: Creating task lists, project planning

---

## Custom Prompts

### Creating Custom Prompts

1. Open "Record with Prompt" command
2. Select "Add Custom Prompt"
3. Fill in the form:
   - **Prompt Name**: Short, descriptive name (e.g., "Blog Post Draft")
   - **Category**: Optional organization (e.g., "Writing", "Work", "Personal")
   - **Prompt Text**: Instructions for the AI on how to format your transcription

**Example Custom Prompt**:
```
Name: Blog Post Draft
Category: Writing
Prompt: Transform this transcribed speech into a well-structured blog post.
Add an engaging title, introduction, body paragraphs with subheadings,
and a conclusion. Use a conversational yet professional tone.
Include transition sentences between paragraphs.
```

### Editing Custom Prompts

1. Find your prompt in "Record with Prompt"
2. Press `Cmd+E` or select "Edit Prompt"
3. Update any field
4. Save changes

**Note**: Built-in prompts cannot be edited. Create a custom prompt instead if you need modifications.

### Organizing with Categories

Categories help organize large prompt libraries:

**Suggested Categories**:
- **Work**: Business-related prompts
- **Personal**: Personal note-taking
- **Communication**: Emails, messages, social media
- **Development**: Code and technical docs
- **Writing**: Articles, blogs, creative writing
- **Education**: Study notes, research
- **Health**: Health logs, fitness notes

**Benefits**:
- Faster prompt discovery
- Logical grouping
- Scalable organization as your library grows

---

## Setting a Default Prompt

Your default prompt is used by the "Quick Record" command for instant recording.

**How to Set**:
1. Open "Record with Prompt"
2. Find the prompt you want as default
3. Press `Cmd+D` or select "Set as Default Prompt"
4. Confirmation appears

**Current Default**:
- Look for the green "Default" tag on any prompt
- Only one prompt can be default at a time
- If you don't set a default, the built-in "Default" prompt is used

**Strategic Defaults**:
- Set your most frequently used prompt as default
- Change default based on your current project/workflow
- Business users might default to "Professional Email"
- Developers might default to "Code Documentation"

---

## Visual Indicators

### Prompt Tags

| Tag | Color | Meaning |
|-----|-------|---------|
| Built-in | Blue | System-provided prompt, cannot be edited |
| Custom | Purple | User-created prompt, fully editable |
| Default | Green | Current default prompt for Quick Record |

### Icons

| Icon | Meaning |
|------|---------|
| ⭐ Stars | Built-in prompt |
| 📄 Document | Custom prompt |
| ➕ Plus | Add new prompt |
| ℹ️ Info | Information/empty state |
| 🎤 Microphone | Start recording |
| ✏️ Pencil | Edit |
| 🗑️ Trash | Delete |

---

## Keyboard Shortcuts

### Record with Prompt Interface

| Action | Shortcut |
|--------|----------|
| Record with prompt | `Enter` |
| Set as default | `Cmd+D` |
| Edit prompt | `Cmd+E` |
| Delete prompt | `Cmd+Delete` |
| Open preferences | `Cmd+,` |

### During Recording

| Action | Shortcut |
|--------|----------|
| Stop recording | `Enter` |

### After Recording

| Action | Shortcut |
|--------|----------|
| Record again | Select and press `Enter` |
| Copy transcription | Select and press `Enter` |

---

## Workflow Examples

### Example 1: Quick Daily Notes
1. Set "Default" as your default prompt (if not already)
2. Use "Quick Record" command with hotkey
3. Speak your notes
4. Press Enter
5. Text is cleaned up and copied to clipboard

### Example 2: Professional Email Workflow
1. Set "Professional Email" as default prompt
2. Use "Quick Record" throughout the day
3. Each recording becomes a properly formatted email
4. Paste directly into email client

### Example 3: Development Documentation
1. Create custom prompt: "API Endpoint Docs"
2. Customize prompt for your API doc format
3. While coding, use "Record with Prompt" → select "API Endpoint Docs"
4. Dictate endpoint details
5. Get formatted documentation ready to commit

### Example 4: Meeting-Specific Prompts
1. Create custom prompts for different meeting types:
   - "Daily Standup Notes"
   - "Client Meeting Summary"
   - "Sprint Planning Notes"
2. Organize in "Meetings" category
3. Before each meeting, select appropriate prompt
4. Record discussion
5. Get perfectly formatted notes

---

## Tips & Best Practices

### Prompt Writing Tips

1. **Be Specific**: Clear instructions yield better results
   - ❌ "Make it better"
   - ✅ "Fix grammar, add paragraph breaks, use professional tone"

2. **Include Format Details**: Specify the exact output format
   - ✅ "Use bullet points for action items"
   - ✅ "Start each task with an action verb"
   - ✅ "Include code blocks for examples"

3. **Set Tone Expectations**: Tell the AI how formal to be
   - "Professional and formal"
   - "Casual and conversational"
   - "Technical and precise"

4. **Define Structure**: Describe the organization
   - "Introduction, 3 main points, conclusion"
   - "Title, overview, step-by-step instructions"
   - "Problem, solution, next steps"

### Organization Tips

1. **Use Categories Consistently**: Stick to a category naming scheme
2. **Keep Prompts Focused**: One prompt = one purpose
3. **Name Prompts Clearly**: Names should describe the output, not the input
4. **Review and Refine**: Periodically review prompts and improve them
5. **Delete Unused Prompts**: Keep your library clean and relevant

### Performance Tips

1. **Set Appropriate Defaults**: Your most-used prompt should be default
2. **Use Quick Record**: For frequent transcriptions with same format
3. **Hotkey Quick Record**: Set a global hotkey in Raycast for instant access
4. **Batch Similar Tasks**: Record multiple items with the same prompt in one session

---

## Advanced Features

### Default Prompt Strategy

**Scenario-Based Defaults**:
- **Morning**: Set "Task List" as default for planning your day
- **Work Hours**: Set "Professional Email" for correspondence
- **Dev Time**: Set "Code Documentation" for programming
- **Evening**: Set "Personal Notes" for journaling

You can change your default throughout the day based on your current activity!

### Custom Prompt Templates

Create prompt "templates" for specific workflows:

**Template: Customer Support Response**
```
Transform this into a customer support email response.
Start with empathy, address the specific issue mentioned,
provide a clear solution or next steps, and end with a
supportive closing. Maintain a helpful, professional tone.
```

**Template: Code Review Comment**
```
Format this as a constructive code review comment.
Start with positive feedback if applicable, clearly explain
the issue or suggestion, provide an example if relevant,
and use collaborative language ("we could", "let's consider").
```

---

## Troubleshooting

### Default Prompt Not Working
- Check which prompt has the green "Default" tag
- Try setting a different prompt as default
- Restart Raycast if issue persists

### Can't Edit Built-in Prompt
- Built-in prompts are read-only by design
- Create a custom prompt with similar content
- Customize it to your needs

### Prompt Not Applying Correctly
- Review your prompt text for clarity
- Make instructions more specific
- Test with different wordings
- Check AI refinement is enabled in preferences

### Category Not Showing
- Categories are created automatically when you assign them
- Spelling matters - "Development" ≠ "development"
- Leave category empty to use "Uncategorized"

---

## Future Enhancements

Potential future features based on this architecture:

- [ ] Prompt templates/marketplace
- [ ] Import/export prompts
- [ ] Prompt versioning
- [ ] Usage statistics per prompt
- [ ] Prompt suggestions based on content
- [ ] Multi-language prompt support
- [ ] Prompt chaining (use multiple prompts sequentially)
- [ ] Conditional prompts (auto-select based on keywords)

---

**Version**: 2.0 (Major Update)
**Last Updated**: 2025-10-18
**Features Introduced**: Built-in prompts, categories, default prompt system, Quick Record command
