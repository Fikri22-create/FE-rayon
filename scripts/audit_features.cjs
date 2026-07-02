// Audit script for SIM Rayon Cicurug 10 (CommonJS version)
// Checks compliance of existing features against specification
const fs = require('fs');
const path = require('path');

// Resolve root directories relative to this script location
const scriptDir = __dirname;
const frontendRoot = path.resolve(scriptDir, '../../frontend');
const backendRoot = path.resolve(scriptDir, '../../backend');

function fileContains(filePath, regex) {
  const content = fs.readFileSync(filePath, 'utf8');
  return regex.test(content);
}

function checkPiketSchedule() {
  const scheduleFile = path.join(frontendRoot, 'src', 'pages', 'Duty', 'DutySchedule.jsx');
  if (!fs.existsSync(scheduleFile)) return false;
  const regex = /(format|toLocaleDateString)/i;
  return fileContains(scheduleFile, regex);
}

function checkHistoryPiket() {
  const historyFile = path.join(frontendRoot, 'src', 'pages', 'Duty', 'DutyHistory.jsx');
  if (!fs.existsSync(historyFile)) return false;
  const cols = ['Hari', 'Tanggal', 'Nama Siswa', 'Rombel', 'Status'];
  const content = fs.readFileSync(historyFile, 'utf8');
  const hasAllCols = cols.every(col => new RegExp(col, 'i').test(content));
  const hasExport = /export/i.test(content);
  return hasAllCols && hasExport;
}

function checkLoadingAnimations() {
  const componentDir = path.join(frontendRoot, 'src', 'components');
  if (!fs.existsSync(componentDir)) return false;
  const files = fs.readdirSync(componentDir);
  return files.some(f => {
    const fp = path.join(componentDir, f);
    const txt = fs.readFileSync(fp, 'utf8');
    return /framer-motion/.test(txt);
  });
}

function checkAvatarSync() {
  const avatarFile = path.join(frontendRoot, 'src', 'components', 'ProfileAvatar.jsx');
  if (!fs.existsSync(avatarFile)) return false;
  const content = fs.readFileSync(avatarFile, 'utf8');
  return /useEffect\s*\(.*fetch.*avatar/.test(content);
}

function checkSidebar() {
  const sidebarFile = path.join(frontendRoot, 'src', 'components', 'Sidebar.jsx');
  if (!fs.existsSync(sidebarFile)) return false;
  const content = fs.readFileSync(sidebarFile, 'utf8');
  return !/@/.test(content);
}

function checkNavbar() {
  const navbarFile = path.join(frontendRoot, 'src', 'components', 'Navbar.jsx');
  if (!fs.existsSync(navbarFile)) return false;
  const content = fs.readFileSync(navbarFile, 'utf8');
  return /user\.name/.test(content) && !/Siswa/.test(content);
}

function checkLandingPages() {
  const appFile = path.join(frontendRoot, 'src', 'App.jsx');
  if (!fs.existsSync(appFile)) return false;
  const content = fs.readFileSync(appFile, 'utf8');
  const routes = ['HomePage', 'AboutPage', 'StructurePage', 'GalleryPage'];
  return routes.every(r => new RegExp(r).test(content));
}

function checkMemberDirectory() {
  const dirFile = path.join(frontendRoot, 'src', 'pages', 'Member', 'MemberDirectory.jsx');
  const cardFile = path.join(frontendRoot, 'src', 'components', 'MemberCard.jsx');
  return fs.existsSync(dirFile) && fs.existsSync(cardFile);
}

function generateMarkdown(res) {
  let md = '# Audit Report - SIM Rayon Cicurug 10\n\n';
  md += '| Feature | Compliant? | Notes |\n';
  md += '|---|---|---|\n';
  for (const [key, ok] of Object.entries(res)) {
    const name = key.replace(/([A-Z])/g, ' $1').trim();
    md += `| ${name} | ${ok ? '✅' : '❌'} | ${ok ? '' : 'Needs implementation'} |\n`;
  }
  md += `\n*Generated on ${new Date().toISOString()}*\n`;
  return md;
}

function runAudit() {
  const results = {
    piketSchedule: checkPiketSchedule(),
    historyPiket: checkHistoryPiket(),
    loadingAnimations: checkLoadingAnimations(),
    avatarSync: checkAvatarSync(),
    sidebarClean: checkSidebar(),
    navbarUserName: checkNavbar(),
    landingPagesSplit: checkLandingPages(),
    memberDirectory: checkMemberDirectory()
  };
  const reportPath = path.resolve(scriptDir, '../../docs/audit_report.md');
  const md = generateMarkdown(results);
  fs.writeFileSync(reportPath, md, 'utf8');
  console.log('Audit completed. Report written to', reportPath);
}

runAudit();
