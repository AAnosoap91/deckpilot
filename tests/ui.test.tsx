import React from'react';
import{beforeEach,describe,it,expect}from'vitest';
import{render,screen,within,cleanup}from'@testing-library/react';
import userEvent from'@testing-library/user-event';
import App from'../src/App';
beforeEach(()=>{cleanup();localStorage.clear()});
describe('standalone editor',()=>{
 it('previews English sample, updates one slide and changes theme without AI',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.selectOptions(screen.getByLabelText('内容语言'),'en');
  await user.click(screen.getByRole('button',{name:'体验示例'}));
  expect(screen.getByText(/示例文稿 · 未调用 AI/)).toBeTruthy();
  expect(screen.getByRole('img',{name:/Good ideas/})).toBeTruthy();
  await user.clear(screen.getByLabelText('页面标题'));
  await user.type(screen.getByLabelText('页面标题'),'A clear new story');
  expect(screen.getByRole('img',{name:/A clear new story/})).toBeTruthy();
  const picker=screen.getByRole('group',{name:'视觉主题'});
  await user.click(within(picker).getByRole('button',{name:'科技'}));
  expect(within(picker).getByRole('button',{name:'科技'}).getAttribute('aria-pressed')).toBe('true');
 });
});
