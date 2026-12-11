
import { Palette, Type, RotateCcw } from "lucide-react";

const ThemeCustomizer = ({ pageData, updatePage }) => {
  const resetTheme = () => {
    updatePage("primaryColor", "#6c5ce7");
    updatePage("secondaryColor", "#f2efff");
    updatePage("font", "Inter");
  };

  return (
    <div className="theme-customizer">
      <div className="builder-panel-heading">
        <h3>Customize Theme</h3>
        <p>Personalize the look of your landing page.</p>
      </div>

      <div className="theme-control-group">
        <label><Palette size={17} /> Primary Color</label>

        <div className="color-picker-control">
          <input
            type="color"
            value={pageData.primaryColor}
            onChange={(e) => updatePage("primaryColor", e.target.value)}
          />
          <span>{pageData.primaryColor}</span>
        </div>
      </div>

      <div className="theme-control-group">
        <label><Palette size={17} /> Background Color</label>

        <div className="color-picker-control">
          <input
            type="color"
            value={pageData.secondaryColor}
            onChange={(e) => updatePage("secondaryColor", e.target.value)}
          />
          <span>{pageData.secondaryColor}</span>
        </div>
      </div>

      <div className="theme-control-group">
        <label><Type size={17} /> Font Family</label>

        <select
          value={pageData.font}
          onChange={(e) => updatePage("font", e.target.value)}
        >
          <option value="Inter">Inter</option>
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
          <option value="Trebuchet MS">Trebuchet MS</option>
        </select>
      </div>

      <button className="reset-theme-btn" onClick={resetTheme}>
        <RotateCcw size={16} /> Reset Theme
      </button>
    </div>
  );
};

export default ThemeCustomizer;
