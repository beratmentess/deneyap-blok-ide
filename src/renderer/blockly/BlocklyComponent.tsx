import React, { useEffect, useRef } from 'react';
import * as Blockly from 'blockly/core';
import * as Tr from 'blockly/msg/tr';
import 'blockly/blocks'; // Standard blocks
import {
  DENEYAP_TOOLBOX,
  DENEYAP_VARIABLE_EXTRA_BLOCKS,
  DENEYAP_PROCEDURE_EXTRA_BLOCKS
} from './toolbox/toolboxDefinition';
import { registerDeneyapBlocks } from './blocks/deneyapBlocks';
import { registerReferenceBlocks } from './blocks/referenceBlocks';
import { registerDeneyapGenerators } from './generators/deneyapGenerators';
import { registerStandardGenerators } from './generators/standardGenerators';
import { cppGenerator } from './generators/cppGenerator';

// Set language to Turkish
Blockly.setLocale(Tr as any);

// Register blocks & generators once
registerDeneyapBlocks();
registerReferenceBlocks();
registerDeneyapGenerators();
registerStandardGenerators();

/** Yerleşik dinamik flyout içeriğinin sonuna Deneyap'a özel blokları ekler. */
function withExtraBlocks(
  base: Blockly.utils.toolbox.FlyoutItemInfoArray,
  extraTypes: string[]
): Blockly.utils.toolbox.FlyoutItemInfoArray {
  const extras = extraTypes
    .filter((type) => !!Blockly.Blocks[type])
    .map((type) => ({ kind: 'block', type }) as Blockly.utils.toolbox.BlockInfo);
  return [...base, ...extras];
}

// Başlangıç blokları: Deneyap Kurulum & Döngü + D10 LED yak/söndür
const STARTER_WORKSPACE = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'deneyap_kurulum_dongu',
        x: 60,
        y: 50,
        inputs: {
          LOOP: {
            block: {
              type: 'deneyap_digital_write',
              fields: {
                PIN: 'D10',
                STATE: 'HIGH'
              },
              next: {
                block: {
                  type: 'deneyap_delay',
                  inputs: {
                    DELAY_MS: {
                      shadow: {
                        type: 'math_number',
                        fields: { NUM: 1000 }
                      }
                    }
                  },
                  next: {
                    block: {
                      type: 'deneyap_digital_write',
                      fields: {
                        PIN: 'D10',
                        STATE: 'LOW'
                      },
                      next: {
                        block: {
                          type: 'deneyap_delay',
                          inputs: {
                            DELAY_MS: {
                              shadow: {
                                type: 'math_number',
                                fields: { NUM: 1000 }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
};

interface BlocklyComponentProps {
  onCodeChange: (code: string) => void;
  /** Blok görünümü gizlenip tekrar gösterildiğinde SVG boyutunu yenilemek için */
  isVisible?: boolean;
  onWorkspaceChange?: (jsonState: any) => void;
  initialState?: any;
}

export interface BlocklyComponentHandle {
  getWorkspaceJson: () => any;
  loadWorkspaceJson: (state: any) => void;
  clearWorkspace: () => void;
}

export const BlocklyComponent = React.forwardRef<BlocklyComponentHandle, BlocklyComponentProps>(
  ({ onCodeChange, onWorkspaceChange, initialState, isVisible = true }, ref) => {
    const blocklyDiv = useRef<HTMLDivElement>(null);
    const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);

    React.useImperativeHandle(ref, () => ({
      getWorkspaceJson: () => {
        if (!workspaceRef.current) return null;
        return Blockly.serialization.workspaces.save(workspaceRef.current);
      },
      loadWorkspaceJson: (state: any) => {
        if (!workspaceRef.current || !state) return;
        Blockly.serialization.workspaces.load(state, workspaceRef.current);
      },
      clearWorkspace: () => {
        if (workspaceRef.current) {
          workspaceRef.current.clear();
          // Yeni projede de başlangıç bloğu (Kurulum / Döngü) ile açılır
          Blockly.serialization.workspaces.load(STARTER_WORKSPACE, workspaceRef.current);
        }
      }
    }));

    useEffect(() => {
      if (!blocklyDiv.current) return;

      // Inject Blockly
      const workspace = Blockly.inject(blocklyDiv.current, {
        toolbox: DENEYAP_TOOLBOX,
        grid: {
          spacing: 20,
          length: 3,
          colour: '#cbd5e1',
          snap: true
        },
        zoom: {
          controls: true,
          wheel: true,
          startScale: 1.0,
          maxScale: 3,
          minScale: 0.3,
          scaleSpeed: 1.2
        },
        trashcan: true,
        move: {
          scrollbars: true,
          drag: true,
          wheel: true
        }
      });

      workspaceRef.current = workspace;

      // custom: 'VARIABLE' / 'PROCEDURE' kategorileri "contents" alanını yok sayar.
      // Yerleşik içerik + Deneyap ek blokları için kendi callback'lerimizi kaydediyoruz.
      workspace.registerToolboxCategoryCallback('DENEYAP_VARIABLE', (ws) =>
        withExtraBlocks(Blockly.Variables.flyoutCategory(ws), DENEYAP_VARIABLE_EXTRA_BLOCKS)
      );
      workspace.registerToolboxCategoryCallback('DENEYAP_PROCEDURE', (ws) =>
        withExtraBlocks(Blockly.Procedures.flyoutCategory(ws), DENEYAP_PROCEDURE_EXTRA_BLOCKS)
      );

      // Load initial state if provided
      if (initialState) {
        try {
          Blockly.serialization.workspaces.load(initialState, workspace);
        } catch (e) {
          console.warn('Initial state could not be loaded:', e);
        }
      } else {
        // Create initial default starter blocks: Deneyap Kurulum & Döngü with blink LED
        try {
          Blockly.serialization.workspaces.load(STARTER_WORKSPACE, workspace);
        } catch (e) {
          console.error('Default blocks error:', e);
        }
      }

      const regenerate = () => {
        try {
          onCodeChange(cppGenerator.workspaceToCode(workspace));
        } catch (err: any) {
          // Bir bloğun üreticisi hata verse bile önizleme tamamen bozulmasın
          console.error('C++ kod üretimi hatası:', err);
          onCodeChange(`// [HATA] C++ kodu üretilemedi: ${err?.message || err}\n`);
        }
      };

      // Initial code generation
      regenerate();

      // Listen for workspace changes (salt arayüz olaylarında — seçim, kaydırma, zoom — yeniden üretme)
      const changeListener = (e: Blockly.Events.Abstract) => {
        if (e.isUiEvent) return;
        regenerate();

        if (onWorkspaceChange) {
          const jsonState = Blockly.serialization.workspaces.save(workspace);
          onWorkspaceChange(jsonState);
        }
      };

      workspace.addChangeListener(changeListener);

      const handleResize = () => {
        Blockly.svgResize(workspace);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        workspace.dispose();
      };
    }, []);

    // Blok görünümü tekrar görünür olduğunda Blockly SVG boyutlarını yeniden hesapla
    useEffect(() => {
      if (isVisible && workspaceRef.current) {
        Blockly.svgResize(workspaceRef.current);
      }
    }, [isVisible]);

    return (
      <div
        ref={blocklyDiv}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          overflow: 'hidden'
        }}
      />
    );
  }
);
