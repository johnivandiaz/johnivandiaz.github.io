const browserSync = require('browser-sync').create();
const cp = require('child_process');

const bundle = process.platform === 'win32' ? 'bundle.bat' : 'bundle';

const cssPath = 'css/**/*.css';
const jsPath = '_scripts/*.js';
const templatePath = [
  '*.html',
  '+(_includes|_layouts)/*.html',
  '*.yml',
  '_data/*.yml',
  'projects/**/*.md',
  'conferences/**/*.md',
  '_posts/*',
];

module.exports = gulp => {
  const reloadBrowser = done => {
    browserSync.reload();
    done();
  };
  // run `jekyll build`
  gulp.task('jekyll-build', done => {
    return cp
      .spawn(bundle, ['exec', 'jekyll', 'build'], { stdio: 'inherit' })
      .on('close', done);
  });

  // run `jekyll build` with _config_dev.yml
  gulp.task('jekyll-dev', done => {
    return cp
      .spawn(
        bundle,
        ['exec', 'jekyll', 'build', '--config', '_config.yml,_config_dev.yml'],
        { stdio: 'inherit' }
      )
      .on('close', done);
  });

  // Rebuild Jekyll then reload the page
  gulp.task('jekyll-rebuild', gulp.series(['jekyll-dev', reloadBrowser]));

  // Copy edited CSS into Jekyll's output and refresh the browser.
  gulp.task('css-update', () => gulp.src(cssPath).pipe(gulp.dest('_site/css')));

  gulp.task(
    'serve',
    gulp.series('jekyll-dev', 'scripts', () => {
      browserSync.init({
        port: 3001,
        host: '127.0.0.1',
        listen: '127.0.0.1',
        server: {
          baseDir: '_site',
        },
      });

      gulp.watch(cssPath, gulp.series('css-update', reloadBrowser));
      gulp.watch(jsPath, gulp.series(['scripts', reloadBrowser]));
      gulp.watch(templatePath, gulp.task('jekyll-rebuild'));
    })
  );
};
