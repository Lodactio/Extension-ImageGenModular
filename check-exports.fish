# Check prompt-builder.js
echo "=== Missing from prompt-builder.js ==="
for fn in setConnectionSettings setCustomSystemPrompt generatePromptIsolated getPrompt generateFreeModePrompt generateMultimodalPrompt getQuietPrompt processReply getRawLastMessage getGenerationType refinePrompt combinePrefixes getCharacterPrefix getCharacterNegativePrefix getCharacterAvatarUrl getUserAvatarUrl
    if not grep -q "export.*function $fn\|export.*const $fn" prompt-builder.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from core.js ==="
for fn in generatePicture sendGenerationRequest processTriggers loadSettings loadSettingOptions loadSamplers loadModels loadSchedulers loadVaes writePromptFields
    if not grep -q "export.*function $fn\|export.*const $fn" core.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from utils.js ==="
for fn in getClosestAspectRatio getClosestSize ensureSelectionExists
    if not grep -q "export.*function $fn\|export.*const $fn" utils.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from validation.js ==="
for fn in validateAutoUrl validateSdcppUrl validateDrawthingsUrl validateVladUrl validateComfyUrl validateComfyRunPodUrl isValidState getSdRequestBody
    if not grep -q "export.*function $fn\|export.*const $fn" validation.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from ui/ui.js ==="
for fn in addSDGenButtons addPromptTemplates toggleSourceControls adjustElementScrollHeight switchModelSpecificControls getClosestKnownResolution onComfyOpenWorkflowEditorClick onComfyNewWorkflowClick onComfyDeleteWorkflowClick onComfyRenameWorkflowClick onStyleSelect onDeleteStyleClick onSaveStyleClick onRenameStyleClick
    if not grep -q "export.*function $fn\|export.*const $fn" ui/ui.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from ui/gallery.js ==="
for fn in sdMessageButton generateMediaSwipe sendMessage getVisibilityByInitiator onImageSwiped setTypeSpecificDimensions restoreOriginalDimensions
    if not grep -q "export.*function $fn\|export.*const $fn" ui/gallery.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from ui/slash-commands.js ==="
for fn in registerFunctionTool changeComfyWorkflow applyCommandArguments
    if not grep -q "export.*function $fn\|export.*const $fn" ui/slash-commands.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end

echo ""
echo "=== Missing from settings.js ==="
for fn in onSourceChange onScaleInput onStepsInput onModelChange onVaeChange onSamplerChange onResolutionChange onSchedulerChange onPromptPrefixInput onNegativePromptInput onWidthInput onHeightInput onChatChanged
    if not grep -q "export.*function $fn\|export.*const $fn" settings.js 2>/dev/null
        echo "  MISSING: $fn"
    end
end